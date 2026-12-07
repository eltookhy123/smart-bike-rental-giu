const pool = require('../config/db');

const getStats = async () => {
    const result = await pool.query(
        `SELECT
             (SELECT COUNT(*)::int FROM bikes) AS total_bikes,
             (SELECT COUNT(*)::int FROM bikes WHERE status = $1) AS available_bikes,
             (SELECT COUNT(*)::int FROM bikes WHERE status = $2) AS rented_bikes,
             (SELECT COUNT(*)::int FROM bikes WHERE status = $3) AS maintenance_bikes,
             (SELECT COUNT(*)::int FROM stations) AS stations,
             (SELECT COUNT(*)::int FROM users) AS users,
             (SELECT COUNT(*)::int FROM rentals) AS rentals`,
        ['available', 'rented', 'maintenance']
    );

    const stats = result.rows[0];
    return {
        totalBikes: Number(stats.total_bikes),
        availableBikes: Number(stats.available_bikes),
        rentedBikes: Number(stats.rented_bikes),
        maintenanceBikes: Number(stats.maintenance_bikes),
        stations: Number(stats.stations),
        users: Number(stats.users),
        rentals: Number(stats.rentals)
    };
};

module.exports = { getStats };
