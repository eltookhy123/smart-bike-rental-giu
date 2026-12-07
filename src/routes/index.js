const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const usersRoutes = require('./users.routes');
const stationsRoutes = require('./stations.routes');
const bikesRoutes = require('./bikes.routes');
const rentalsRoutes = require('./rentals.routes');
const reportsRoutes = require('./reports.routes');
const adminRoutes = require('./admin.routes');

// Authentication routes
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/stations', stationsRoutes);
router.use('/bikes', bikesRoutes);
router.use('/rentals', rentalsRoutes);
router.use('/reports', reportsRoutes);
router.use('/admin', adminRoutes);

module.exports = router;