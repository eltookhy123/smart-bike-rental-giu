const pool = require('../config/db');
const HttpError = require('../utils/httpError');

const getAllStations = async () => {
    const result = await pool.query(
        `SELECT
             s.station_id,
             s.name,
             s.latitude,
             s.longitude,
             s.capacity,
             COUNT(b.bike_id) FILTER (WHERE b.status = 'available')::int AS available_bikes
         FROM stations s
         LEFT JOIN bikes b ON b.station_id = s.station_id
         GROUP BY s.station_id
         ORDER BY s.station_id`
    );

    return result.rows;
};

const createStation = async ({ name, latitude, longitude, capacity } = {}) => {
    if (typeof name !== 'string' || name.trim() === '') {
        throw new HttpError(400, 'Name must be a non-empty string');
    }
    if (name.trim().length > 100) {
        throw new HttpError(400, 'Name must be 100 characters or fewer');
    }
    if (typeof latitude !== 'number' || !Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
        throw new HttpError(400, 'Latitude must be between -90 and 90');
    }
    if (typeof longitude !== 'number' || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
        throw new HttpError(400, 'Longitude must be between -180 and 180');
    }
    if (!Number.isInteger(capacity) || capacity <= 0) {
        throw new HttpError(400, 'Capacity must be a positive integer');
    }

    const result = await pool.query(
        `INSERT INTO stations (name, latitude, longitude, capacity)
         VALUES ($1, $2, $3, $4)
         RETURNING station_id, name, latitude, longitude, capacity`,
        [name.trim(), latitude, longitude, capacity]
    );

    return result.rows[0];
};

module.exports = { getAllStations, createStation };