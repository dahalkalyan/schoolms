// backend/src/controllers/staffController.js
const path = require('path');
const fs = require('fs');
const csv = require('csv-parser');
const unzipper = require('unzipper');
const prisma = require('../config/db');

exports.listStaff = async (req, res, next) => {
  try {
    const { schoolId, departmentId, page = 1, limit = 50 } = req.query;
    const where = {
      ...(schoolId && { schoolId }),
      ...(departmentId && { departmentId }),
    };
    const [staff, total] = await Promise.all([
      prisma.staff.findMany({
        where,
        include: { department: true },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: { name: 'asc' },
      }),
      prisma.staff.count({ where }),
    ]);
    res.json({ staff, total, page: Number(page), limit: Number(limit) });
  } catch (e) { next(e); }
};

exports.createStaff = async (req, res, next) => {
  try {
    const staff = await prisma.staff.create({ data: req.body });
    res.status(201).json(staff);
  } catch (e) { next(e); }
};

exports.getStaff = async (req, res, next) => {
  try {
    const staff = await prisma.staff.findUniqueOrThrow({
      where: { id: req.params.id },
      include: { department: true, school: true },
    });
    res.json(staff);
  } catch (e) { next(e); }
};

exports.updateStaff = async (req, res, next) => {
  try {
    const staff = await prisma.staff.update({ where: { id: req.params.id }, data: req.body });
    res.json(staff);
  } catch (e) { next(e); }
};

exports.deleteStaff = async (req, res, next) => {
  try {
    await prisma.staff.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e) { next(e); }
};

// CSV: columns — name, email, phone, role, departmentId, schoolId, imageId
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
            errors.push({ row: i + 2, error: 'Missing required: name, schoolId' });
            continue;
          }
          const s = await prisma.staff.create({
            data: {
              name: row.name,
              email: row.email || null,
              phone: row.phone || null,
              role: row.role || null,
              imageId: row.imageId || null,
              schoolId: row.schoolId,
              departmentId: row.departmentId || null,
            },
          });
          created.push(s);
        } catch (err) {
          errors.push({ row: i + 2, error: err.message });
        }
      }
      fs.unlink(req.file.path, () => {});
      res.json({ created: created.length, errors });
    })
    .on('error', next);
};

exports.uploadPhotos = async (req, res, next) => {
  if (!req.file) return res.status(400).json({ error: 'No ZIP file uploaded' });
  const photosDir = path.join(__dirname, '../../uploads/staff');
  fs.mkdirSync(photosDir, { recursive: true });
  const matched = [];
  const unmatched = [];

  try {
    const zip = fs.createReadStream(req.file.path).pipe(unzipper.Parse({ forceStream: true }));
    for await (const entry of zip) {
      const fileName = path.basename(entry.path);
      const ext = path.extname(fileName).toLowerCase();
      const imageId = path.basename(fileName, ext);
      if (!['.jpg', '.jpeg', '.png'].includes(ext)) { entry.autodrain(); continue; }
      const destPath = path.join(photosDir, fileName);
      await new Promise((resolve, reject) => {
        entry.pipe(fs.createWriteStream(destPath)).on('finish', resolve).on('error', reject);
      });
      const staff = await prisma.staff.findFirst({ where: { imageId } });
      if (staff) {
        await prisma.staff.update({ where: { id: staff.id }, data: { photoUrl: `/uploads/staff/${fileName}` } });
        matched.push(imageId);
      } else { unmatched.push(imageId); }
    }
    fs.unlink(req.file.path, () => {});
    res.json({ matched: matched.length, unmatched, matchedIds: matched });
  } catch (e) { next(e); }
};
