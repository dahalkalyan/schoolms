// backend/src/controllers/schoolController.js
const prisma = require('../config/db');

// ── Schools ─────────────────────────────────────────────────────────────────

exports.listSchools = async (_req, res, next) => {
  try {
    const schools = await prisma.school.findMany({
      include: { academicYears: true, _count: { select: { students: true, staff: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(schools);
  } catch (e) { next(e); }
};

exports.createSchool = async (req, res, next) => {
  try {
    const school = await prisma.school.create({ data: req.body });
    res.status(201).json(school);
  } catch (e) { next(e); }
};

exports.getSchool = async (req, res, next) => {
  try {
    const school = await prisma.school.findUniqueOrThrow({
      where: { id: req.params.id },
      include: {
        academicYears: true,
        classes: { include: { sections: true } },
        departments: true,
        _count: { select: { students: true, staff: true } },
      },
    });
    res.json(school);
  } catch (e) { next(e); }
};

exports.updateSchool = async (req, res, next) => {
  try {
    const school = await prisma.school.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(school);
  } catch (e) { next(e); }
};

exports.deleteSchool = async (req, res, next) => {
  try {
    await prisma.school.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e) { next(e); }
};

// ── Academic Years ──────────────────────────────────────────────────────────

exports.listAcademicYears = async (req, res, next) => {
  try {
    const years = await prisma.academicYear.findMany({
      where: { schoolId: req.params.id },
      orderBy: { label: 'desc' },
    });
    res.json(years);
  } catch (e) { next(e); }
};

exports.createAcademicYear = async (req, res, next) => {
  try {
    const year = await prisma.academicYear.create({
      data: { ...req.body, schoolId: req.params.id },
    });
    res.status(201).json(year);
  } catch (e) { next(e); }
};

exports.activateAcademicYear = async (req, res, next) => {
  try {
    const { schoolId, yearId } = req.params;
    // Deactivate all years for this school, then activate the target
    await prisma.$transaction([
      prisma.academicYear.updateMany({ where: { schoolId }, data: { isActive: false } }),
      prisma.academicYear.update({ where: { id: yearId }, data: { isActive: true } }),
    ]);
    res.json({ message: 'Academic year activated' });
  } catch (e) { next(e); }
};

// ── Classes ─────────────────────────────────────────────────────────────────

exports.listClasses = async (req, res, next) => {
  try {
    const classes = await prisma.class.findMany({
      where: { schoolId: req.params.id },
      include: { sections: true, _count: { select: { students: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(classes);
  } catch (e) { next(e); }
};

exports.createClass = async (req, res, next) => {
  try {
    const cls = await prisma.class.create({
      data: { ...req.body, schoolId: req.params.id },
    });
    res.status(201).json(cls);
  } catch (e) { next(e); }
};

// ── Sections ─────────────────────────────────────────────────────────────────

exports.listSections = async (req, res, next) => {
  try {
    const sections = await prisma.section.findMany({
      where: { classId: req.params.classId },
    });
    res.json(sections);
  } catch (e) { next(e); }
};

exports.createSection = async (req, res, next) => {
  try {
    const section = await prisma.section.create({
      data: { ...req.body, classId: req.params.classId },
    });
    res.status(201).json(section);
  } catch (e) { next(e); }
};

// ── Departments ──────────────────────────────────────────────────────────────

exports.listDepartments = async (req, res, next) => {
  try {
    const depts = await prisma.department.findMany({
      where: { schoolId: req.params.id },
      include: { _count: { select: { staff: true } } },
    });
    res.json(depts);
  } catch (e) { next(e); }
};

exports.createDepartment = async (req, res, next) => {
  try {
    const dept = await prisma.department.create({
      data: { ...req.body, schoolId: req.params.id },
    });
    res.status(201).json(dept);
  } catch (e) { next(e); }
};
