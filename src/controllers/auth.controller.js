const authService = require('../services/auth.service');

// Register a new user.
const register = async (req, res, next) => {
    try {
        const { giuId, fullName, email, password } = req.body || {};
        const user = await authService.register(giuId, fullName, email, password);
        return res.status(201).json({ success: true, user });
    } catch (error) {
        return next(error);
    }
};

// Log in an existing user.
const login = async (req, res, next) => {
    try {
        const { giuId, password } = req.body || {};
        const { token, user } = await authService.login(giuId, password);
        return res.status(200).json({ success: true, token, user });
    } catch (error) {
        return next(error);
    }
};

module.exports = { register, login };