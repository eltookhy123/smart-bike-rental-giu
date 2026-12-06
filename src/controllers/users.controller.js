const usersService = require('../services/users.service');

// Get the logged-in user's profile.
const getProfile = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const user = await usersService.getProfile(userId);
        return res.status(200).json({ success: true, user });
    } catch (error) {
        return next(error);
    }
};

// Update the logged-in user's profile.
const updateProfile = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { fullName, phone } = req.body || {};
        const updates = {};

        if (fullName !== undefined) {
            updates.full_name = fullName;
        }
        if (phone !== undefined) {
            updates.phone = phone;
        }

        const user = await usersService.updateProfile(userId, updates);
        return res.status(200).json({ success: true, user });
    } catch (error) {
        return next(error);
    }
};

// Get the logged-in user's statistics.
const getStats = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const stats = await usersService.getStats(userId);
        return res.status(200).json({ success: true, stats });
    } catch (error) {
        return next(error);
    }
};

module.exports = { getProfile, updateProfile, getStats };