const pool = require('../config/db');
const HttpError = require('../utils/httpError');

const createReport = async (userId, { bikeId, description } = {}) => {
    const numericUserId = Number(userId);
    if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
        throw new HttpError(400, 'Invalid user ID');
    }

    const numericBikeId = Number(bikeId);
    if (!Number.isInteger(numericBikeId) || numericBikeId <= 0) {
        throw new HttpError(400, 'Invalid bike ID');
    }
    if (typeof description !== 'string' || description.trim() === '') {
        throw new HttpError(400, 'Description is required');
    }

    const bikeResult = await pool.query(
        'SELECT bike_id FROM bikes WHERE bike_id = $1',
        [numericBikeId]
    );
    if (bikeResult.rowCount === 0) {
        throw new HttpError(404, 'Bike not found');
    }

    const result = await pool.query(
        `INSERT INTO bike_problems (bike_id, user_id, description, status)
         VALUES ($1, $2, $3, $4)
         RETURNING problem_id, bike_id, user_id, description, reported_at, status`,
        [numericBikeId, numericUserId, description.trim(), 'reported']
    );

    return result.rows[0];
};

const getAllReports = async () => {
    const result = await pool.query(
        `SELECT problem_id, bike_id, user_id, description, reported_at, status
         FROM bike_problems
         ORDER BY reported_at DESC, problem_id DESC`
    );

    return result.rows;
};

module.exports = { createReport, getAllReports };
