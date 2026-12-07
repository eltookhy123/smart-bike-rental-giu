const bikesService = require('../services/bikes.service');
const HttpError = require('../utils/httpError');

const getAllBikes = async (req, res, next) => {
    try {
        const { status, stationId } = req.query || {};
        const bikes = await bikesService.getAllBikes({ status, stationId });
        return res.status(200).json({ success: true, bikes });
    } catch (error) {
        return next(error);
    }
};

const createBike = async (req, res, next) => {
    try {
        const { model, type, stationId } = req.body || {};
        const result = await bikesService.createBike({ model, type, stationId });
        return res.status(201).json({ success: true, ...result });
    } catch (error) {
        return next(error);
    }
};

const updateBikeStatus = async (req, res, next) => {
    try {
        const bikeId = Number(req.params.id);
        if (!Number.isInteger(bikeId) || bikeId <= 0) {
            throw new HttpError(400, 'Invalid bike ID');
        }

        const { status } = req.body || {};
        const bike = await bikesService.updateBikeStatus(bikeId, status);
        return res.status(200).json({ success: true, bike });
    } catch (error) {
        return next(error);
    }
};

const unlockBike = async (req, res, next) => {
    try {
        const bikeId = req.params.id;
        const { qr_payload } = req.body || {};
        const result = await bikesService.unlockAndStartTrip(bikeId, req.user.id, qr_payload);
        return res.status(201).json({ success: true, ...result });
    } catch (error) {
        return next(error);
    }
};

const getLockStatus = async (req, res, next) => {
    try {
        const bikeId = req.params.id;
        const lock = await bikesService.getLockStatus(bikeId);
        return res.status(200).json({ success: true, lock });
    } catch (error) {
        return next(error);
    }
};

const reportLocation = async (req, res, next) => {
    try {
        const bikeId = req.params.id;
        const { lat, lng } = req.body || {};
        const location = await bikesService.updateLocation(bikeId, { lat, lng });
        return res.status(200).json({ success: true, location });
    } catch (error) {
        return next(error);
    }
};

const getLocation = async (req, res, next) => {
    try {
        const bikeId = req.params.id;
        const location = await bikesService.getLocation(bikeId);
        return res.status(200).json({ success: true, location });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    getAllBikes,
    createBike,
    updateBikeStatus,
    unlockBike,
    getLockStatus,
    reportLocation,
    getLocation
};