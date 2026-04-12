// backend/src/routes/students.js
const router = require('express').Router();
const ctrl = require('../controllers/studentController');
const { photoUpload, csvUpload, zipUpload } = require('../middleware/upload');

router.get('/', ctrl.listStudents);
router.post('/', ctrl.createStudent);
router.get('/:id', ctrl.getStudent);
router.put('/:id', ctrl.updateStudent);
router.delete('/:id', ctrl.deleteStudent);

// Bulk CSV import
router.post('/bulk-import', csvUpload.single('file'), ctrl.bulkImport);

// ZIP photo upload — filenames must match imageId
router.post('/photos', zipUpload.single('zip'), ctrl.uploadPhotos);

module.exports = router;
