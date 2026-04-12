// backend/src/routes/staff.js
const router = require('express').Router();
const ctrl = require('../controllers/staffController');
const { csvUpload, zipUpload } = require('../middleware/upload');

router.get('/', ctrl.listStaff);
router.post('/', ctrl.createStaff);
router.get('/:id', ctrl.getStaff);
router.put('/:id', ctrl.updateStaff);
router.delete('/:id', ctrl.deleteStaff);
router.post('/bulk-import', csvUpload.single('file'), ctrl.bulkImport);
router.post('/photos', zipUpload.single('zip'), ctrl.uploadPhotos);

module.exports = router;
