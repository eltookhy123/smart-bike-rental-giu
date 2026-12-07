const express = require('express');
const cors = require('cors');

const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Global middleware
app.use(cors());
app.use(express.json());

// Basic health-check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'Smart Bike Rental API is running'
    });
});

// API routes
app.use('/api', routes);

// Centralized error handling (must be last)
app.use(errorHandler);

module.exports = app;