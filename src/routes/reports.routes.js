const express = require('express');
const reportsController = require('../controllers/reports.controller');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticate, reportsController.createReport);
router.get('/', authenticate, authorize('admin'), reportsController.getAllReports);

module.exports = router;
