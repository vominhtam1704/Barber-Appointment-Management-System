const crypto = require('crypto');
const { Payment, Appointment } = require('../models');
const { NotFoundError, AuthorizationError, ConflictError } = require('../utils/errorHandler');
const { responseSuccess } = require('../utils/responseHandler');

class PaymentController {
    async payOnline(req, res, next) {
        try {
            const { appointment_id, payment_method = 'online' } = req.body;
            if (!appointment_id) {
                throw new NotFoundError('Cần chỉ định appointment_id');
            }

            const appointment = await Appointment.findByPk(appointment_id);
            if (!appointment) {
                throw new NotFoundError('Lịch hẹn không tồn tại');
            }

            if (appointment.customer_id !== req.user.user_id) {
                throw new AuthorizationError('Bạn không có quyền thanh toán lịch của người khác');
            }

            const existing = await Payment.findOne({ where: { appointment_id } });
            if (existing && existing.status === 'completed') {
                throw new ConflictError('Thanh toán đã hoàn tất');
            }

            const totalPrice = parseFloat(appointment.total_price || 0);
            const discountAmount = parseFloat(appointment.discount_amount || 0);
            const amount = Math.max(totalPrice - discountAmount, 0).toFixed(2);

            const transactionId = crypto.randomBytes(8).toString('hex').toUpperCase();

            const payload = {
                appointment_id,
                customer_id: req.user.user_id,
                amount,
                payment_method,
                status: 'completed',
                transaction_id: `ONLINE-${transactionId}`
            };

            const payment = existing
                ? await existing.update(payload)
                : await Payment.create(payload);

            responseSuccess(res, payment, 'Thanh toán thành công');
        } catch (error) {
            next(error);
        }
    }

    async createMomoOrder(req, res, next) {
        try {
            const { appointment_id } = req.body;
            if (!appointment_id) {
                throw new NotFoundError('Cần chỉ định appointment_id');
            }

            const appointment = await Appointment.findByPk(appointment_id);
            if (!appointment) {
                throw new NotFoundError('Lịch hẹn không tồn tại');
            }

            if (appointment.customer_id !== req.user.user_id) {
                throw new AuthorizationError('Bạn không có quyền thanh toán lịch của người khác');
            }

            const amount = Math.max(parseFloat(appointment.total_price || 0) - parseFloat(appointment.discount_amount || 0), 0).toFixed(2);

            const momoLink = `${process.env.MOMO_BASE_URL}/pay?partnerCode=${process.env.MOMO_PARTNER_CODE}&amount=${amount}&orderId=${appointment_id}-${Date.now()}`;

            responseSuccess(res, { momoUrl: momoLink, amount }, 'OK');
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new PaymentController();
