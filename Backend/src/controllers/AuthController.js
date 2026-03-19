const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { AuthenticationError, ValidationError, ConflictError } = require('../utils/errorHandler');
const { responseSuccess, responseError } = require('../utils/responseHandler');
const logger = require('../utils/logger');
const authValidator = require('../validators/authValidator');

class AuthController {
    async register(req, res, next) {
        try {
            const { full_name, email, phone, password_hash, role } = req.body;
            const cleanedPhone = phone?.trim() || null;

            // Validate input
            await authValidator.register.validateAsync(req.body);

            // Check if user already exists
            const existingUser = await User.findOne({ where: { email } });
            if (existingUser) {
                throw new ConflictError('Email đã tồn tại');
            }

            // Create new user
            const newUser = await User.create({
                full_name,
                email,
                phone: cleanedPhone,
                password_hash,
                role: role || 'customer',
                is_active: true
            });

            logger.info(`Người dùng mới đã đăng ký: ${email}`);

            const userResponse = {
                user_id: newUser.user_id,
                full_name: newUser.full_name,
                email: newUser.email,
                role: newUser.role
            };

            responseSuccess(res, userResponse, 'Đăng ký thành công', 201);
        } catch (error) {
            next(error);
        }
    }

    async login(req, res, next) {
        try {
            const { email, password_hash } = req.body;

            // Validate input
            await authValidator.login.validateAsync(req.body);

            // Find user
            const user = await User.findOne({ 
                where: { email, is_active: true },
                attributes: ['user_id', 'full_name', 'email', 'password_hash', 'role']
            });

            if (!user) {
                throw new AuthenticationError('Email hoặc mật khẩu không chính xác');
            }

            // Verify password
            const isPasswordValid = await user.verifyPassword(password_hash);
            if (!isPasswordValid) {
                throw new AuthenticationError('Email hoặc mật khẩu không chính xác');
            }

            // Generate tokens
            const accessToken = jwt.sign(
                {
                    user_id: user.user_id,
                    email: user.email,
                    role: user.role
                },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRE || '1h' }
            );

            const refreshToken = jwt.sign(
                { user_id: user.user_id },
                process.env.REFRESH_TOKEN_SECRET,
                { expiresIn: process.env.REFRESH_TOKEN_EXPIRE || '7d' }
            );

            logger.info(`Người dùng đã đăng nhập: ${email}`);

            const userResponse = {
                user_id: user.user_id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            };

            responseSuccess(res, {
                user: userResponse,
                accessToken,
                refreshToken,
                expiresIn: process.env.JWT_EXPIRE || '1h'
            }, 'Đăng nhập thành công', 200);
        } catch (error) {
            next(error);
        }
    }

    async refreshToken(req, res, next) {
        try {
            const { refreshToken } = req.body;

            if (!refreshToken) {
                throw new AuthenticationError('Refresh token không được cung cấp');
            }

            const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
            
            const user = await User.findByPk(decoded.user_id, {
                attributes: ['user_id', 'email', 'role']
            });

            if (!user) {
                throw new AuthenticationError('Người dùng không tồn tại');
            }

            const newAccessToken = jwt.sign(
                {
                    user_id: user.user_id,
                    email: user.email,
                    role: user.role
                },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRE || '1h' }
            );

            responseSuccess(res, {
                accessToken: newAccessToken,
                expiresIn: process.env.JWT_EXPIRE || '1h'
            }, 'Token đã được tạo lại');
        } catch (error) {
            next(error);
        }
    }

    async logout(req, res, next) {
        try {
            logger.info(`Người dùng đã đăng xuất: ${req.user.email}`);
            responseSuccess(res, null, 'Đăng xuất thành công');
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AuthController();
