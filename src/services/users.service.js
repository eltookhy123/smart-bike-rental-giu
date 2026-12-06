const pool = require('../config/db');
const HttpError = require('../utils/httpError');

const getProfile = async (userId) => {
    const result = await pool.query(
        `SELECT user_id, giu_id, full_name, email, role, phone, created_at
         FROM users
         WHERE user_id = $1`,
        [userId]
    );

    if (result.rowCount === 0) {
        throw new HttpError(404, 'User not found');
    }

    return result.rows[0];
};

const updateProfile = async (userId, updates) => {
    if (!updates || typeof updates !== 'object' || Array.isArray(updates)) {
        throw new HttpError(400, 'At least one profile field must be provided');
    }

    const fields = Object.keys(updates);
    if (fields.length === 0) {
        throw new HttpError(400, 'At least one profile field must be provided');
    }
    if (fields.some((field) => !['full_name', 'phone'].includes(field))) {
        throw new HttpError(400, 'Only full_name and phone can be updated');
    }

    const values = [];
    const assignments = [];

    if (Object.prototype.hasOwnProperty.call(updates, 'full_name')) {
        if (typeof updates.full_name !== 'string' || updates.full_name.trim() === '') {
            throw new HttpError(400, 'Full name must be a non-empty string');
        }
        const fullName = updates.full_name.trim();
        if (fullName.length > 100) {
            throw new HttpError(400, 'Full name must be 100 characters or fewer');
        }
        values.push(fullName);
        assignments.push(`full_name = $${values.length}`);
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'phone')) {
        if (updates.phone !== null && typeof updates.phone !== 'string') {
            throw new HttpError(400, 'Phone must be a string or null');
        }
        const phone = updates.phone === null ? null : updates.phone.trim();
        if (phone !== null && phone.length > 30) {
            throw new HttpError(400, 'Phone must be 30 characters or fewer');
        }
        values.push(phone === '' ? null : phone);
        assignments.push(`phone = $${values.length}`);
    }

    values.push(userId);
    const result = await pool.query(
        `UPDATE users
         SET ${assignments.join(', ')}
         WHERE user_id = $${values.length}
         RETURNING user_id, giu_id, full_name, email, role, phone, created_at`,
        values
    );

    if (result.rowCount === 0) {
        throw new HttpError(404, 'User not found');
    }

    return result.rows[0];
};

const getStats = async (userId) => {
    const result = await pool.query(
        `SELECT
             COALESCE(SUM(distance), 0) AS distance_km,
             COALESCE(SUM(co2_saved_g), 0) AS co2_saved_g,
             COALESCE(SUM(calories_burned), 0) AS calories_burned
         FROM rentals
         WHERE user_id = $1`,
        [userId]
    );

    const totals = result.rows[0];
    return {
        distanceKm: Number(totals.distance_km),
        co2SavedG: Number(totals.co2_saved_g),
        caloriesBurned: Number(totals.calories_burned)
    };
};

module.exports = { getProfile, updateProfile, getStats };