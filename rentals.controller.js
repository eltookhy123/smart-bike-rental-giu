const rentalsService = require('../services/rentals.service');

const endRental = async (req, res, next) => {
    try {
        const { endStationId } = req.body || {};
        const rental = await rentalsService.endRental(
            req.params.id,
            req.user.id,
            endStationId
        );
        return res.status(200).json({ success: true, rental });
    } catch (error) {
        return next(error);
    }
};

const getRentalHistory = async (req, res, next) => {
    try {
        const rentals = await rentalsService.getRentalHistory(req.user.id);
        return res.status(200).json({ success: true, rentals });
    } catch (error) {
        return next(error);
    }
};

module.exports = { endRental, getRentalHistory };
