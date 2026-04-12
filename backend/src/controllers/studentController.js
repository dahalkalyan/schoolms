// backend/src/controllers/studentController.js
const path = require('path');
const fs = require('fs');
const csv = require('csv-parser');
const unzipper = require('unzipper');
const prisma = require('../config/db');

// ── CRUD ─────────────────────────────────────────────────────────────────────

exports.listStudents = async (req, res, next) => {
  try {
    const { schoolId, classId, sectionId, academicYearId, page = 1, limit = 50 } = req.query;
    const where = {
      ...(schoolId && { schoolId }),
      ...(classId && { classId }),
      ...(sectionId && { sectionId }),
      ...(academicYearId && { academicYearId }),
    };
    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        include: { class: true, section: true, academicYear: true },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: { name: 'asc' },
      }),
      prisma.student.count({ where }),
    ]);
    res.json({ students, total, page: Number(page), limit: Number(limit) });
  } catch (e) { next(e); }
};

exports.createStudent = async (req, res, next) => {
  try {
    const student = await prisma.student.create({ data: req.body });
    res.status(201).json(student);
  } catch (e) { next(e); }
};

exports.getStudent = async (req, res, next) => {
  try {
    const student = await prisma.student.findUniqueOrThrow({
      where: { id: req.params.id },
      include: { class: true, section: true, academicYear: true, school: true },
    });
    res.json(student);
  } catch (e) { next(e); }
};

exports.updateStudent = async (req, res, next) => {
  try {
    const student = await prisma.student.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(student);
  } catch (e) { next(e); }
};

exports.deleteStudent = async (req, res, next) => {
  try {
    await prisma.student.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e) { next(e); }
};

// ── Bulk CSV Import ──────────────────────────────────────────────────────────
// Expected CSV columns: name, rollNo, gender, dob, imageId, classId, sectionId, academicYearId, schoolId

exports.bulkImport = async (req, res, next) => {
  if (!req.file) return res.status(400).json({ error: 'No CSV file uploaded' });

  const results = [];
  const errors = [];

  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (row) => results.push(row))
    .on('end', async () => {
      const created = [];
      for (let i = 0; i < results.length; i++) {
        const row = results[i];
        try {
          if (!row.name || !row.schoolId) {
            errors.push({ row: i + 2, error: 'Missing required fields: name, schoolId' });
            continue;
          }
          const student = await prisma.student.create({
            data: {
              name: row.name,
              rollNo: row.rollNo || null,
              gender: row.gender || null,
              dob: row.dob ? new Date(row.dob) : null,
              imageId: row.imageId || null,
              schoolId: row.schoolId,
              classId: row.classId || null,
              sectionId: row.sectionId || null,
              academicYearId: row.academicYearId || null,
            },
          });
          created.push(student);
        } catch (err) {
          errors.push({ row: i + 2, error: err.message });
        }
      }
      // Cleanup temp file
      fs.unlink(req.file.path, () => {});
      res.json({ created: created.length, errors });
    })
    .on('error', next);
};

// ── Photo ZIP Upload ─────────────────────────────────────────────────────────
// ZIP contains images named {imageId}.jpg (or .png, .jpeg)

exports.uploadPhotos = async (req, res, next) => {
  if (!req.file) return res.status(400).json({ error: 'No ZIP file uploaded' });

  const photosDir = path.join(__dirname, '../../uploads/students');
  fs.mkdirSync(photosDir, { recursive: true });

  const matched = [];
  const unmatched = [];

  try {
    const zip = fs.createReadStream(req.file.path).pipe(unzipper.Parse({ forceStream: true }));

    for await (const entry of zip) {
      const fileName = path.basename(entry.path);
      const ext = path.extname(fileName).toLowerCase();
      const imageId = path.basename(fileName, ext);

      if (!['.jpg', '.jpeg', '.png'].includes(ext)) {
        entry.autodrain();
        continue;
      }

      const destPath = path.join(photosDir, fileName);
      await new Promise((resolve, reject) => {
        entry.pipe(fs.createWriteStream(destPath)).on('finish', resolve).on('error', reject);
      });

      // Try to match with a student record and update photoUrl
      const student = await prisma.student.findFirst({ where: { imageId } });
      if (student) {
        await prisma.student.update({
          where: { id: student.id },
          data: { photoUrl: `/uploads/students/${fileName}` },
        });
        matched.push(imageId);
      } else {
        unmatched.push(imageId);
      }
    }

    fs.unlink(req.file.path, () => {});
    res.json({ matched: matched.length, unmatched, matchedIds: matched });
  } catch (e) { next(e); }
};
