const express = require('express');
const router = express.Router();

const bikesController = require('../controllers/bikes.controller');
const { authenticate, authorize } = require('../middleware/auth');
const deviceAuth = require('../middleware/deviceAuth');

router.get('/', authenticate, bikesController.getAllBikes);

router.post('/', authenticate, authorize('admin'), bikesController.createBike);

router.patch('/:id/status', authenticate, authorize('admin'), bikesController.updateBikeStatus);

router.post('/:id/unlock', authenticate, authorize('student', 'staff'), bikesController.unlockBike);

router.get('/:id/lock-status', deviceAuth, bikesController.getLockStatus);

router.post('/:id/location', deviceAuth, bikesController.reportLocation);

router.get('/:id/location', authenticate, bikesController.getLocation);

module.exports = router;