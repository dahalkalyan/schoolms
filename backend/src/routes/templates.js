// backend/src/routes/templates.js
const router = require('express').Router();
const ctrl = require('../controllers/templateController');

router.get('/', ctrl.listTemplates);
router.post('/', ctrl.createTemplate);
router.get('/:id', ctrl.getTemplate);
router.put('/:id', ctrl.updateTemplate);
router.delete('/:id', ctrl.deleteTemplate);

// Generate ID cards as PDF
router.post('/:id/render', ctrl.renderCards);

module.exports = router;
