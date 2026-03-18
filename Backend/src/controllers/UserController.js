const { User } = require('../models');
const { NotFoundError } = require('../utils/errorHandler');
const { responseSuccess, responseError } = require('../utils/responseHandler');
const logger = require('../utils/logger');

class UserController {
    async getAll(req, res, next) {
        try {
            const { page = 1, limit = 10, role } = req.query;
            const offset = (page - 1) * limit;

            const where = role ? { role } : {};

            const { count, rows } = await User.findAndCountAll({
                where,
                attributes: ['user_id', 'full_name', 'email', 'phone', 'role', 'is_active', 'created_at'],
                offset,
                limit: parseInt(limit),
                order: [['created_at', 'DESC']]
            });

            responseSuccess(res, {
                total: count,
                page: parseInt(page),
                limit: parseInt(limit),
                users: rows
            }, 'Lấy danh sách người dùng thành công');
        } catch (error) {
            next(error);
        }
    }

    async getById(req, res, next) {
        try {
            const { id } = req.params;

            const user = await User.findByPk(id, {
                attributes: ['user_id', 'full_name', 'email', 'phone', 'role', 'avatar_url', 'is_active', 'created_at', 'updated_at']
            });

            if (!user) {
                throw new NotFoundError('Người dùng không tồn tại');
            }

            responseSuccess(res, user);
        } catch (error) {
            next(error);
        }
    }

    async update(req, res, next) {
        try {
            const { id } = req.params;
            const { full_name, phone, avatar_url } = req.body;

            const user = await User.findByPk(id);

            if (!user) {
                throw new NotFoundError('Người dùng không tồn tại');
            }

            // Only owner or admin can update
            if (req.user.user_id !== parseInt(id) && req.user.role !== 'admin') {
                throw new AuthorizationError('Không có quyền cập nhật');
            }

            await user.update({
                full_name: full_name || user.full_name,
                phone: phone || user.phone,
                avatar_url: avatar_url || user.avatar_url
            });

            logger.info(`Cập nhật tài khoản người dùng: ${user.email}`);

            responseSuccess(res, user, 'Cập nhật thông tin thành công');
        } catch (error) {
            next(error);
        }
    }

    async delete(req, res, next) {
        try {
            const { id } = req.params;

            const user = await User.findByPk(id);

            if (!user) {
                throw new NotFoundError('Người dùng không tồn tại');
            }

            await user.destroy();

            logger.info(`Xóa tài khoản người dùng: ${user.email}`);

            responseSuccess(res, null, 'Xóa người dùng thành công');
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new UserController();
