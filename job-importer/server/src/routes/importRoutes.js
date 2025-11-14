const express = require('express');
const { triggerImport, getHistory } = require('../controllers/importController');
const router = express.Router();

router.get('/history', getHistory);
router.post('/trigger/:feedUrl', triggerImport);

module.exports = router;
