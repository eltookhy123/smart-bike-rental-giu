const pool = require('../config/db');
const HttpError = require('../utils/httpError');
const { calculateSustainability } = require('../utils/sustainability');

const EARTH_RADIUS_KM = 6371;

const toRadians = (degrees) => degrees * Math.PI / 180;

const calculateDistanceKm = (startLatitude, startLongitude, endLatitude, endLongitude) => {
    const latitudeDifference = toRadians(endLatitude - startLatitude);
    const longitudeDifference = toRadians(endLongitude - startLongitude);
    const startLatitudeRadians = toRadians(startLatitude);
    const endLatitudeRadians = toRadians(endLatitude);
    const haversine = Math.sin(latitudeDifference / 2) ** 2
        + Math.cos(startLatitudeRadians)
        * Math.cos(endLatitudeRadians)
        * Math.sin(longitudeDifference / 2) ** 2;

    return 2 * EARTH_RADIUS_KM * Math.atan2(
        Math.sqrt(Math.min(1, haversine)),
        Math.sqrt(1 - Math.min(1, haversine))
    );
};

const endRental = async (rentalId, userId, endStationId) => {
    const numericRentalId = Number(rentalId);
    if (!Number.isInteger(numericRentalId) || numericRentalId <= 0) {
        throw new HttpError(400, 'Invalid rental ID');
    }

    const numericUserId = Number(userId);
    if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
        throw new HttpError(400, 'Invalid user ID');
    }

    const numericEndStationId = Number(endStationId);
    if (!Number.isInteger(numericEndStationId) || numericEndStationId <= 0) {
        throw new HttpError(400, 'Invalid end station ID');
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const rentalResult = await client.query(
            `SELECT rental_id, user_id, bike_id, start_station_id, end_time, status
             FROM rentals
             WHERE rental_id = $1
             FOR UPDATE`,
            [numericRentalId]
        );
        if (rentalResult.rowCount === 0) {
            throw new HttpError(404, 'Rental not found');
        }

        const rental = rentalResult.rows[0];
        if (Number(rental.user_id) !== numericUserId) {
            throw new HttpError(403, 'You are not allowed to end this rental');
        }
        if (rental.end_time !== null || rental.status !== 'active') {
            throw new HttpError(409, 'Rental has already ended');
        }
        if (rental.start_station_id === null) {
            throw new HttpError(409, 'Starting station is unavailable');
        }

        const stationsResult = await client.query(
            `SELECT station_id, latitude, longitude
             FROM stations
             WHERE station_id = $1 OR station_id = $2`,
            [rental.start_station_id, numericEndStationId]
        );
        const startStation = stationsResult.rows.find(
            (station) => Number(station.station_id) === Number(rental.start_station_id)
        );
        const endStation = stationsResult.rows.find(
            (station) => Number(station.station_id) === numericEndStationId
        );

        if (!endStation) {
            throw new HttpError(404, 'End station not found');
        }
        if (!startStation) {
            throw new HttpError(409, 'Starting station is unavailable');
        }

        const coordinates = [
            startStation.latitude,
            startStation.longitude,
            endStation.latitude,
            endStation.longitude
        ];
        if (coordinates.some((coordinate) => coordinate === null || !Number.isFinite(Number(coordinate)))) {
            throw new HttpError(409, 'Station coordinates are unavailable');
        }

        const distance = Number(calculateDistanceKm(
            Number(startStation.latitude),
            Number(startStation.longitude),
            Number(endStation.latitude),
            Number(endStation.longitude)
        ).toFixed(2));
        const { co2SavedG, caloriesBurned } = calculateSustainability(distance);

        const updatedRentalResult = await client.query(
            `UPDATE rentals
             SET end_time = NOW(),
                 end_station_id = $1,
                 distance = $2,
                 co2_saved_g = $3,
                 calories_burned = $4,
                 status = $5
             WHERE rental_id = $6
             RETURNING *`,
            [
                numericEndStationId,
                distance,
                co2SavedG,
                caloriesBurned,
                'completed',
                numericRentalId
            ]
        );

        await client.query(
            `UPDATE bikes
             SET status = $1, lock_state = $2, station_id = $3
             WHERE bike_id = $4`,
            ['available', 'LOCKED', numericEndStationId, rental.bike_id]
        );

        await client.query('COMMIT');
        return updatedRentalResult.rows[0];
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

const getRentalHistory = async (userId) => {
    const numericUserId = Number(userId);
    if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
        throw new HttpError(400, 'Invalid user ID');
    }

    const result = await pool.query(
        `SELECT rental_id, user_id, bike_id, start_station_id, end_station_id,
                start_time, end_time, distance, total_cost, status,
                co2_saved_g, calories_burned
         FROM rentals
         WHERE user_id = $1
         ORDER BY start_time DESC, rental_id DESC`,
        [numericUserId]
    );

    return result.rows;
};

module.exports = { endRental, getRentalHistory };
