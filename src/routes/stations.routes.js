const express = require('express');
const stationsController = require('../controllers/stations.controller');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, stationsController.getAllStations);
router.post('/', authenticate, authorize('admin'), stationsController.createStation);

module.exports = router;