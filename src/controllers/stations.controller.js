const stationsService = require('../services/stations.service');

const getAllStations = async (req, res, next) => {
    try {
        const stations = await stationsService.getAllStations();
        return res.status(200).json({ success: true, stations });
    } catch (error) {
        return next(error);
    }
};

const createStation = async (req, res, next) => {
    try {
        const { name, latitude, longitude, capacity } = req.body || {};
        const station = await stationsService.createStation({
            name,
            latitude,
            longitude,
            capacity
        });
        return res.status(201).json({ success: true, station });
    } catch (error) {
        return next(error);
    }
};

module.exports = { getAllStations, createStation };