const Joi = require('joi');

const appointmentValidator = {
    create: Joi.object().keys({
        customer_id: Joi.number().integer().required().messages({
            'any.required': 'ID khách hàng là bắt buộc'
        }),
        barber_id: Joi.number().integer().required().messages({
            'any.required': 'ID thợ cắt là bắt buộc'
        }),
        appointment_date: Joi.date().required().messages({
            'any.required': 'Ngày hẹn là bắt buộc'
        }),
        appointment_time: Joi.string().pattern(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/).required().messages({
            'string.pattern.base': 'Định dạng giờ không hợp lệ (HH:MM)'
        }),
        services: Joi.array().items(Joi.number().integer()).optional(),
        notes: Joi.string().optional().max(500),
        total_price: Joi.number().precision(2).optional()
    }),

    update: Joi.object().keys({
        appointment_date: Joi.date().optional(),
        appointment_time: Joi.string().pattern(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/).optional(),
        notes: Joi.string().optional().max(500),
        status: Joi.string().valid('pending', 'confirmed', 'completed', 'cancelled').optional()
    })
};

module.exports = appointmentValidator;
