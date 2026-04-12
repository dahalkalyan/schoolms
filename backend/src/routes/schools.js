// backend/src/routes/schools.js
const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/schoolController');
const validate = require('../middleware/validate');

// Schools CRUD
router.get('/', ctrl.listSchools);
router.post(
  '/',
  [body('name').notEmpty().withMessage('School name is required')],
  validate,
  ctrl.createSchool
);
router.get('/:id', ctrl.getSchool);
router.put('/:id', ctrl.updateSchool);
router.delete('/:id', ctrl.deleteSchool);

// Academic Years
router.get('/:id/academic-years', ctrl.listAcademicYears);
router.post('/:id/academic-years', ctrl.createAcademicYear);
router.patch('/:schoolId/academic-years/:yearId/activate', ctrl.activateAcademicYear);

// Classes
router.get('/:id/classes', ctrl.listClasses);
router.post('/:id/classes', ctrl.createClass);

// Sections
router.get('/:id/classes/:classId/sections', ctrl.listSections);
router.post('/:id/classes/:classId/sections', ctrl.createSection);

// Departments
router.get('/:id/departments', ctrl.listDepartments);
router.post('/:id/departments', ctrl.createDepartment);

module.exports = router;
