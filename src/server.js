require('dotenv').config();

const app = require('./app');
const pool = require('./config/db');

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        // Check the database connection before starting the server
        await pool.query('SELECT 1');

        app.listen(PORT, () => {
            console.log(`Smart Bike Rental API running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
}

startServer();