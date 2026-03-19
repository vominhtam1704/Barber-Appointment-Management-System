const Joi = require('joi');

const authValidator = {
    register: Joi.object().keys({
        full_name: Joi.string().required().min(3).max(100).messages({
            'string.empty': 'Tên không được để trống',
            'string.min': 'Tên phải có ít nhất 3 ký tự',
            'any.required': 'Tên là bắt buộc'
        }),
        email: Joi.string().required().email().messages({
            'string.email': 'Email không hợp lệ',
            'any.required': 'Email là bắt buộc'
        }),
        phone: Joi.string().empty('').optional().pattern(/^[0-9]{10,15}$/).messages({
            'string.pattern.base': 'Số điện thoại phải từ 10-15 chữ số'
        }),
        password_hash: Joi.string().required().min(8).messages({
            'string.min': 'Mật khẩu phải có ít nhất 8 ký tự',
            'any.required': 'Mật khẩu là bắt buộc'
        }),
        role: Joi.string().valid('customer', 'barber', 'admin').optional()
    }),

    login: Joi.object().keys({
        email: Joi.string().required().email().messages({
            'string.email': 'Email không hợp lệ',
            'any.required': 'Email là bắt buộc'
        }),
        password_hash: Joi.string().required().messages({
            'any.required': 'Mật khẩu là bắt buộc'
        })
    })
};

module.exports = authValidator;
