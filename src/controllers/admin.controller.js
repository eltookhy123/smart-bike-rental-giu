const adminService = require('../services/admin.service');

const getStats = async (req, res, next) => {
    try {
        const stats = await adminService.getStats();
        return res.status(200).json({ success: true, stats });
    } catch (error) {
        return next(error);
    }
};

module.exports = { getStats };
