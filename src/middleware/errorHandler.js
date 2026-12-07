function errorHandler(err, req, res, next) {
    console.error(err);

    const statusCode = err.statusCode || err.status || 500;

    const message = statusCode === 500
        ? 'Internal server error'
        : err.message;

    res.status(statusCode).json({
        success: false,
        error: message
    });
}

module.exports = errorHandler;