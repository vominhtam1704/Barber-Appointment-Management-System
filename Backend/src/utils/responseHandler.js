const responseSuccess = (res, data, message = 'Thành công', statusCode = 200) => {
    res.status(statusCode).json({
        success: true,
        message,
        data,
        timestamp: new Date()
    });
};

const responseError = (res, message = 'Lỗi máy chủ', statusCode = 500, errors = null) => {
    res.status(statusCode).json({
        success: false,
        message,
        errors,
        timestamp: new Date()
    });
};

module.exports = { responseSuccess, responseError };
