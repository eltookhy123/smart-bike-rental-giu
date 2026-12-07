const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,

    // Connection pool settings
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000
});

// Handle unexpected errors from idle database connections
pool.on('error', (error) => {
    console.error('Unexpected PostgreSQL connection error:', error);
});

module.exports = pool;