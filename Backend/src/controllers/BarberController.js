const { Barber, User } = require('../models');
const { responseSuccess } = require('../utils/responseHandler');

class BarberController {
    async getAll(req, res, next) {
        try {
            const { page = 1, limit = 50, is_available } = req.query;
            const offset = (page - 1) * limit;

            const where = {};
            if (is_available !== undefined) {
                where.is_available = is_available === 'true';
            }

            const { count, rows } = await Barber.findAndCountAll({
                where,
                include: [
                    {
                        model: User,
                        as: 'userInfo',
                        attributes: ['user_id', 'full_name', 'email', 'phone', 'avatar_url']
                    }
                ],
                offset,
                limit: parseInt(limit),
                order: [
                    ['is_available', 'DESC'],
                    ['rating', 'DESC'],
                    ['barber_id', 'ASC']
                ]
            });

            responseSuccess(res, {
                total: count,
                page: parseInt(page),
                limit: parseInt(limit),
                barbers: rows
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new BarberController();
