// Authenticate bike devices using a shared secret key.
function deviceAuth(req, res, next) {
    const deviceKey = req.headers['x-device-key'];

    if (!deviceKey || deviceKey !== process.env.DEVICE_KEY) {
        return res.status(401).json({
            message: 'Invalid or missing device key'
        });
    }

    return next();
}

module.exports = deviceAuth;