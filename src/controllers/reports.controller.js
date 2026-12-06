const reportsService = require('../services/reports.service');

const createReport = async (req, res, next) => {
    try {
        const { bikeId, description } = req.body || {};
        const report = await reportsService.createReport(req.user.id, { bikeId, description });
        return res.status(201).json({ success: true, report });
    } catch (error) {
        return next(error);
    }
};

const getAllReports = async (req, res, next) => {
    try {
        const reports = await reportsService.getAllReports();
        return res.status(200).json({ success: true, reports });
    } catch (error) {
        return next(error);
    }
};

module.exports = { createReport, getAllReports };
