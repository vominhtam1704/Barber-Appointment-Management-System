const { Service } = require('../models');
const { NotFoundError, ConflictError } = require('../utils/errorHandler');
const { responseSuccess } = require('../utils/responseHandler');
const logger = require('../utils/logger');

class ServiceController {
    async getAll(req, res, next) {
        try {
            const { page = 1, limit = 10, category, is_active } = req.query;
            const offset = (page - 1) * limit;

            const where = {};
            if (category) where.category = category;
            if (is_active !== undefined) where.is_active = is_active === 'true';

            const { count, rows } = await Service.findAndCountAll({
                where,
                offset,
                limit: parseInt(limit),
                order: [['created_at', 'DESC']]
            });

            responseSuccess(res, {
                total: count,
                page: parseInt(page),
                limit: parseInt(limit),
                services: rows
            });
        } catch (error) {
            next(error);
        }
    }

    async getById(req, res, next) {
        try {
            const { id } = req.params;

            const service = await Service.findByPk(id);

            if (!service) {
                throw new NotFoundError('Dịch vụ không tồn tại');
            }

            responseSuccess(res, service);
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const { service_name, price, duration_minutes, category, description } = req.body;

            // Check if service name already exists
            const existingService = await Service.findOne({ where: { service_name } });
            if (existingService) {
                throw new ConflictError('Tên dịch vụ đã tồn tại');
            }

            const newService = await Service.create({
                service_name,
                price,
                duration_minutes: duration_minutes || 30,
                category,
                description,
                is_active: true
            });

            logger.info(`Tạo dịch vụ mới: ${service_name}`);

            responseSuccess(res, newService, 'Tạo dịch vụ thành công', 201);
        } catch (error) {
            next(error);
        }
    }

    async update(req, res, next) {
        try {
            const { id } = req.params;
            const { service_name, price, duration_minutes, category, description, is_active } = req.body;

            const service = await Service.findByPk(id);

            if (!service) {
                throw new NotFoundError('Dịch vụ không tồn tại');
            }

            // Check if new service name conflicts
            if (service_name && service_name !== service.service_name) {
                const existing = await Service.findOne({ where: { service_name } });
                if (existing) {
                    throw new ConflictError('Tên dịch vụ đã tồn tại');
                }
            }

            await service.update({
                service_name: service_name || service.service_name,
                price: price !== undefined ? price : service.price,
                duration_minutes: duration_minutes !== undefined ? duration_minutes : service.duration_minutes,
                category: category || service.category,
                description: description || service.description,
                is_active: is_active !== undefined ? is_active : service.is_active
            });

            logger.info(`Cập nhật dịch vụ: ${service.service_name}`);

            responseSuccess(res, service, 'Cập nhật dịch vụ thành công');
        } catch (error) {
            next(error);
        }
    }

    async delete(req, res, next) {
        try {
            const { id } = req.params;

            const service = await Service.findByPk(id);

            if (!service) {
                throw new NotFoundError('Dịch vụ không tồn tại');
            }

            await service.destroy();

            logger.info(`Xóa dịch vụ: ${service.service_name}`);

            responseSuccess(res, null, 'Xóa dịch vụ thành công');
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new ServiceController();
