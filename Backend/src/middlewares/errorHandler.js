const logger = require('../utils/logger');
const { AppError } = require('../utils/errorHandler');

const errorHandler = (err, req, res, next) => {
    logger.error(`${err.name}: ${err.message}`, { stack: err.stack });

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
            statusCode: err.statusCode
        });
    }

    // Validation errors from Joi/express-validator
    if (err.details || err.array) {
        const errors = err.details || err.array();
        return res.status(400).json({
            success: false,
            message: 'Lỗi xác thực',
            errors: errors
        });
    }

    // Sequelize validation errors
    if (err.name === 'SequelizeValidationError') {
        return res.status(400).json({
            success: false,
            message: 'Lỗi xác thực dữ liệu',
            errors: err.errors.map(e => ({ field: e.path, message: e.message }))
        });
    }

    // Default server error
    res.status(500).json({
        success: false,
        message: 'Lỗi máy chủ nội bộ',
        ...(process.env.NODE_ENV === 'development' && { error: err.message })
    });
};

module.exports = errorHandler;
