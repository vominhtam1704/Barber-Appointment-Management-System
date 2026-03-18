const validationMiddleware = (validationSchema) => {
    return async (req, res, next) => {
        try {
            const value = await validationSchema.validateAsync(req.body);
            req.validatedBody = value;
            next();
        } catch (error) {
            res.status(400).json({
                success: false,
                message: 'Lỗi xác thực',
                errors: error.details.map(detail => ({
                    field: detail.path.join('.'),
                    message: detail.message
                }))
            });
        }
    };
};

module.exports = validationMiddleware;
