const crypto = require('crypto');
const QRCode = require('qrcode');
const pool = require('../config/db');
const HttpError = require('../utils/httpError');

const getAllBikes = async ({ status, stationId } = {}) => {
    const filters = [];
    const values = [];

    if (status !== undefined && status !== null) {
        values.push(status);
        filters.push(`b.status = $${values.length}`);
    }
    if (stationId !== undefined && stationId !== null) {
        values.push(stationId);
        filters.push(`b.station_id = $${values.length}`);
    }

    const whereClause = filters.length > 0 ? `WHERE ${filters.join(' AND ')}` : '';
    const result = await pool.query(
        `SELECT
             b.bike_id,
             b.model,
             b.type,
             b.status,
             b.lock_state,
             b.station_id,
             b.lat,
             b.lng,
             b.location_updated_at,
             s.name AS station_name
         FROM bikes b
         LEFT JOIN stations s ON s.station_id = b.station_id
         ${whereClause}
         ORDER BY b.bike_id`,
        values
    );

    return result.rows;
};

const createBike = async ({ model, type, stationId } = {}) => {
    if (typeof model !== 'string' || model.trim() === '' || model.trim().length > 100) {
        throw new HttpError(400, 'Model must be a non-empty string of at most 100 characters');
    }
    if (typeof type !== 'string' || type.trim() === '' || type.trim().length > 50) {
        throw new HttpError(400, 'Type must be a non-empty string of at most 50 characters');
    }
    if (!Number.isInteger(stationId) || stationId <= 0) {
        throw new HttpError(400, 'Station ID must be a positive integer');
    }

    const payload = crypto.randomUUID();
    const qrDataUrl = await QRCode.toDataURL(payload);
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const stationResult = await client.query(
            'SELECT station_id, capacity FROM stations WHERE station_id = $1 FOR UPDATE',
            [stationId]
        );
        if (stationResult.rowCount === 0) {
            throw new HttpError(404, 'Station not found');
        }

        const bikeCountResult = await client.query(
            'SELECT COUNT(*)::int AS bike_count FROM bikes WHERE station_id = $1',
            [stationId]
        );
        const capacity = stationResult.rows[0].capacity;
        if (capacity === null || bikeCountResult.rows[0].bike_count >= capacity) {
            throw new HttpError(409, 'Station has no available capacity');
        }

        const bikeResult = await client.query(
            `INSERT INTO bikes (model, type, status, station_id, lock_state)
             VALUES ($1, $2, 'available', $3, 'LOCKED')
             RETURNING bike_id, model, type, status, lock_state, station_id,
                       lat, lng, location_updated_at`,
            [model.trim(), type.trim(), stationId]
        );
        const bike = bikeResult.rows[0];

        const qrResult = await client.query(
            `INSERT INTO qr_codes (bike_id, payload, qr_data_url, is_active)
             VALUES ($1, $2, $3, $4)
             RETURNING qr_id, bike_id, payload, qr_data_url, is_active, created_at`,
            [bike.bike_id, payload, qrDataUrl, true]
        );

        await client.query('COMMIT');
        return { bike, qrCode: qrResult.rows[0] };
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

const updateBikeStatus = async (bikeId, status) => {
    const numericBikeId = Number(bikeId);
    if (!Number.isInteger(numericBikeId) || numericBikeId <= 0) {
        throw new HttpError(400, 'Invalid bike ID');
    }

    if (status !== 'available' && status !== 'maintenance') {
        throw new HttpError(400, 'Status must be available or maintenance');
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const bikeResult = await client.query(
            'SELECT bike_id, status FROM bikes WHERE bike_id = $1 FOR UPDATE',
            [numericBikeId]
        );
        if (bikeResult.rowCount === 0) {
            throw new HttpError(404, 'Bike not found');
        }
        if (bikeResult.rows[0].status === 'rented') {
            throw new HttpError(409, 'Cannot change the status of a rented bike');
        }

        const updatedBikeResult = await client.query(
            `UPDATE bikes
             SET status = $1, lock_state = 'LOCKED'
             WHERE bike_id = $2
             RETURNING bike_id, model, type, status, lock_state, station_id,
                       lat, lng, location_updated_at`,
            [status, numericBikeId]
        );

        await client.query('COMMIT');
        return updatedBikeResult.rows[0];
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

const unlockAndStartTrip = async (bikeId, userId, qrPayload) => {
    const numericBikeId = Number(bikeId);
    if (!Number.isInteger(numericBikeId) || numericBikeId <= 0) {
        throw new HttpError(400, 'Invalid bike ID');
    }

    const numericUserId = Number(userId);
    if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
        throw new HttpError(400, 'Invalid user ID');
    }

    if (typeof qrPayload !== 'string' || qrPayload.trim() === '') {
        throw new HttpError(400, 'Invalid or expired QR code');
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const bikeResult = await client.query(
            'SELECT bike_id, status, station_id FROM bikes WHERE bike_id = $1 FOR UPDATE',
            [numericBikeId]
        );
        if (bikeResult.rowCount === 0) {
            throw new HttpError(404, 'Bike not found');
        }

        const bike = bikeResult.rows[0];
        const qrResult = await client.query(
            `SELECT qr_id
             FROM qr_codes
             WHERE bike_id = $1 AND payload = $2 AND is_active = $3`,
            [numericBikeId, qrPayload, true]
        );
        if (qrResult.rowCount === 0) {
            throw new HttpError(400, 'Invalid or expired QR code');
        }

        if (bike.status !== 'available') {
            throw new HttpError(409, 'Bike is not available');
        }

        const activeRentalResult = await client.query(
            'SELECT rental_id FROM rentals WHERE user_id = $1 AND end_time IS NULL',
            [numericUserId]
        );
        if (activeRentalResult.rowCount > 0) {
            throw new HttpError(409, 'User already has an active rental');
        }

        await client.query(
            `UPDATE bikes
             SET status = $1, lock_state = $2, station_id = $3
             WHERE bike_id = $4`,
            ['rented', 'UNLOCKED', null, numericBikeId]
        );

        const rentalResult = await client.query(
            `INSERT INTO rentals (user_id, bike_id, start_station_id, status)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [numericUserId, numericBikeId, bike.station_id, 'active']
        );

        await client.query('COMMIT');
        return {
            rental: rentalResult.rows[0],
            lock: { command: 'UNLOCK' }
        };
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

const getLockStatus = async (bikeId) => {
    const numericBikeId = Number(bikeId);
    if (!Number.isInteger(numericBikeId) || numericBikeId <= 0) {
        throw new HttpError(400, 'Invalid bike ID');
    }

    const result = await pool.query(
        'SELECT bike_id, lock_state FROM bikes WHERE bike_id = $1',
        [numericBikeId]
    );
    if (result.rowCount === 0) {
        throw new HttpError(404, 'Bike not found');
    }

    const bike = result.rows[0];
    return {
        bikeId: bike.bike_id,
        command: bike.lock_state === 'UNLOCKED' ? 'unlock' : 'lock'
    };
};

const updateLocation = async (bikeId, updates = {}) => {
    const numericBikeId = Number(bikeId);
    if (!Number.isInteger(numericBikeId) || numericBikeId <= 0) {
        throw new HttpError(400, 'Invalid bike ID');
    }

    const { lat, lng } = updates || {};
    if (typeof lat !== 'number' || !Number.isFinite(lat) || lat < -90 || lat > 90) {
        throw new HttpError(400, 'Latitude must be a finite number between -90 and 90');
    }
    if (typeof lng !== 'number' || !Number.isFinite(lng) || lng < -180 || lng > 180) {
        throw new HttpError(400, 'Longitude must be a finite number between -180 and 180');
    }

    const result = await pool.query(
        `UPDATE bikes
         SET lat = $1, lng = $2, location_updated_at = NOW()
         WHERE bike_id = $3
         RETURNING bike_id, lat, lng, location_updated_at`,
        [lat, lng, numericBikeId]
    );
    if (result.rowCount === 0) {
        throw new HttpError(404, 'Bike not found');
    }

    const bike = result.rows[0];
    return {
        bike_id: bike.bike_id,
        lat: Number(bike.lat),
        lng: Number(bike.lng),
        location_updated_at: bike.location_updated_at
    };
};

const getLocation = async (bikeId) => {
    const numericBikeId = Number(bikeId);
    if (!Number.isInteger(numericBikeId) || numericBikeId <= 0) {
        throw new HttpError(400, 'Invalid bike ID');
    }

    const result = await pool.query(
        'SELECT bike_id, lat, lng, location_updated_at FROM bikes WHERE bike_id = $1',
        [numericBikeId]
    );
    if (result.rowCount === 0) {
        throw new HttpError(404, 'Bike not found');
    }

    const bike = result.rows[0];
    return {
        bike_id: bike.bike_id,
        lat: bike.lat === null ? null : Number(bike.lat),
        lng: bike.lng === null ? null : Number(bike.lng),
        location_updated_at: bike.location_updated_at
    };
};

module.exports = {
    getAllBikes,
    createBike,
    updateBikeStatus,
    unlockAndStartTrip,
    getLockStatus,
    updateLocation,
    getLocation
};