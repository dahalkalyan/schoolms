// backend/src/controllers/templateController.js
const path = require('path');
const fs = require('fs');
const PDFDocument = require('pdfkit');
const { v4: uuidv4 } = require('uuid');
const prisma = require('../config/db');

// ── CRUD ─────────────────────────────────────────────────────────────────────

exports.listTemplates = async (req, res, next) => {
  try {
    const { schoolId, forRole } = req.query;
    const templates = await prisma.idCardTemplate.findMany({
      where: {
        ...(schoolId && { schoolId }),
        ...(forRole && { forRole }),
      },
      orderBy: { name: 'asc' },
    });
    res.json(templates);
  } catch (e) { next(e); }
};

exports.createTemplate = async (req, res, next) => {
  try {
    const { schoolId, name, forRole, configJson } = req.body;
    const template = await prisma.idCardTemplate.create({
      data: { schoolId, name, forRole, configJson },
    });
    res.status(201).json(template);
  } catch (e) { next(e); }
};

exports.getTemplate = async (req, res, next) => {
  try {
    const t = await prisma.idCardTemplate.findUniqueOrThrow({ where: { id: req.params.id } });
    res.json(t);
  } catch (e) { next(e); }
};

exports.updateTemplate = async (req, res, next) => {
  try {
    const t = await prisma.idCardTemplate.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(t);
  } catch (e) { next(e); }
};

exports.deleteTemplate = async (req, res, next) => {
  try {
    await prisma.idCardTemplate.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e) { next(e); }
};

// ── Render ID Cards ──────────────────────────────────────────────────────────
/**
 * POST /api/templates/:id/render
 * Body: { schoolId, filters: { classId?, sectionId?, academicYearId? }, forRole }
 *
 * Fetches matching students/staff, renders each into the template,
 * and returns a PDF stream (or saves and returns URL).
 */
exports.renderCards = async (req, res, next) => {
  try {
    const template = await prisma.idCardTemplate.findUniqueOrThrow({
      where: { id: req.params.id },
    });

    const { filters = {}, forRole } = req.body;
    const role = forRole || template.forRole;

    // Fetch records
    let records = [];
    if (role === 'student') {
      records = await prisma.student.findMany({
        where: {
          schoolId: template.schoolId,
          ...(filters.classId && { classId: filters.classId }),
          ...(filters.sectionId && { sectionId: filters.sectionId }),
          ...(filters.academicYearId && { academicYearId: filters.academicYearId }),
        },
        include: { class: true, section: true },
      });
    } else {
      records = await prisma.staff.findMany({
        where: {
          schoolId: template.schoolId,
          ...(filters.departmentId && { departmentId: filters.departmentId }),
        },
        include: { department: true },
      });
    }

    const school = await prisma.school.findUnique({ where: { id: template.schoolId } });

    // Create a print job record
    const job = await prisma.idCardPrintJob.create({
      data: {
        schoolId: template.schoolId,
        templateId: template.id,
        filters,
        status: 'processing',
      },
    });

    // Generate PDF
    const outputDir = path.join(__dirname, '../../uploads/print-jobs');
    fs.mkdirSync(outputDir, { recursive: true });
    const fileName = `${job.id}.pdf`;
    const outputPath = path.join(outputDir, fileName);

    await generateIdCardPDF(records, template, school, outputPath);

    await prisma.idCardPrintJob.update({
      where: { id: job.id },
      data: { status: 'done', outputUrl: `/uploads/print-jobs/${fileName}` },
    });

    res.json({
      jobId: job.id,
      recordCount: records.length,
      downloadUrl: `/uploads/print-jobs/${fileName}`,
    });
  } catch (e) { next(e); }
};

// ── PDF Generation ────────────────────────────────────────────────────────────
// ID card size: 85.6 x 54 mm = ~243 x 153 pt (1 mm ≈ 2.835 pt)
const CARD_W = 243; // points
const CARD_H = 153;
const CARDS_PER_ROW = 2;
const CARDS_PER_COL = 5;
const MARGIN = 20;

async function generateIdCardPDF(records, template, school, outputPath) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: MARGIN });
    const stream = fs.createWriteStream(outputPath);
    doc.pipe(stream);

    const config = template.configJson;
    let cardIndex = 0;

    for (const record of records) {
      const col = cardIndex % CARDS_PER_ROW;
      const row = Math.floor(cardIndex / CARDS_PER_ROW) % CARDS_PER_COL;

      if (cardIndex > 0 && cardIndex % (CARDS_PER_ROW * CARDS_PER_COL) === 0) {
        doc.addPage();
      }

      const x = MARGIN + col * (CARD_W + 10);
      const y = MARGIN + row * (CARD_H + 10);

      renderCard(doc, x, y, record, school, template, config);
      cardIndex++;
    }

    doc.end();
    stream.on('finish', resolve);
    stream.on('error', reject);
  });
}

function renderCard(doc, x, y, record, school, template, config) {
  // Card border
  doc.rect(x, y, CARD_W, CARD_H).fillAndStroke('#f0f4ff', '#3b82f6');

  // Header bar
  doc.rect(x, y, CARD_W, 28).fill('#1e3a5f');

  // School name in header
  doc.fillColor('white').fontSize(8).font('Helvetica-Bold')
    .text(school?.name || 'School Name', x + 4, y + 8, { width: CARD_W - 8, align: 'center' });

  // Resolve bound fields from template config or use defaults
  const elements = config?.elements || [];

  // If no custom config, fall back to default layout
  if (elements.length === 0) {
    renderDefaultCard(doc, x, y, record, school);
    return;
  }

  // Render each configured element
  for (const el of elements) {
    const elX = x + (el.x || 0);
    const elY = y + (el.y || 0);
    const value = resolveBinding(el.binding, record, school);

    doc.fillColor(el.color || '#111827').fontSize(el.fontSize || 8)
      .font(el.bold ? 'Helvetica-Bold' : 'Helvetica')
      .text(value, elX, elY, { width: el.width || 100, align: el.align || 'left' });
  }
}

function renderDefaultCard(doc, x, y, record, school) {
  // Photo placeholder
  const photoX = x + 8;
  const photoY = y + 34;
  if (record.photoUrl) {
    try {
      const localPath = path.join(__dirname, '../../', record.photoUrl);
      doc.image(localPath, photoX, photoY, { width: 50, height: 60, cover: [50, 60] });
    } catch {
      doc.rect(photoX, photoY, 50, 60).stroke('#ccc');
      doc.fillColor('#aaa').fontSize(6).text('No Photo', photoX + 8, photoY + 28);
    }
  } else {
    doc.rect(photoX, photoY, 50, 60).stroke('#cbd5e1');
    doc.fillColor('#94a3b8').fontSize(6).text('PHOTO', photoX + 14, photoY + 27);
  }

  // Text info
  const textX = x + 68;
  doc.fillColor('#1e3a5f').fontSize(9).font('Helvetica-Bold')
    .text(record.name || '—', textX, y + 36, { width: 165 });

  doc.fillColor('#374151').fontSize(7).font('Helvetica');
  if (record.rollNo) doc.text(`Roll No: ${record.rollNo}`, textX, y + 48);
  if (record.class) doc.text(`Class: ${record.class.name}`, textX, y + 57);
  if (record.section) doc.text(`Section: ${record.section.name}`, textX, y + 66);
  if (record.role) doc.text(`Role: ${record.role}`, textX, y + 57);
  if (record.department) doc.text(`Dept: ${record.department.name}`, textX, y + 66);

  // Bottom strip with ID
  doc.rect(x, y + CARD_H - 20, CARD_W, 20).fill('#e8f0fe');
  doc.fillColor('#1e3a5f').fontSize(7).font('Helvetica')
    .text(`ID: ${record.id.slice(0, 12).toUpperCase()}`, x + 8, y + CARD_H - 13);
}

function resolveBinding(binding, record, school) {
  if (!binding) return '';
  const map = {
    name: record.name,
    rollNo: record.rollNo,
    class: record.class?.name,
    section: record.section?.name,
    role: record.role,
    department: record.department?.name,
    school: school?.name,
    id: record.id?.slice(0, 12),
  };
  return map[binding] || binding;
}
