const { Op } = require('sequelize');
const { Appointment, Barber, User, Service, AppointmentService, Payment } = require('../models');
const { NotFoundError, ConflictError, ValidationError, AuthorizationError } = require('../utils/errorHandler');
const { responseSuccess } = require('../utils/responseHandler');
const logger = require('../utils/logger');

const appointmentIncludes = [
    { model: User, as: 'customer', attributes: ['user_id', 'full_name', 'email', 'phone'] },
    {
        model: Barber,
        as: 'barber',
        attributes: ['barber_id', 'specialist', 'rating', 'working_start_time', 'working_end_time', 'is_available'],
        include: [
            { model: User, as: 'userInfo', attributes: ['user_id', 'full_name', 'email', 'avatar_url'] }
        ]
    },
    { model: AppointmentService, as: 'services', include: [{ model: Service, as: 'service' }] },
    { model: Payment, as: 'payment' }
];

const loadAppointmentWithRelations = (appointmentId) => {
    return Appointment.findByPk(appointmentId, {
        include: appointmentIncludes
    });
};

class AppointmentController {
    async getAll(req, res, next) {
        try {
            const { page = 1, limit = 10, customer_id, barber_id, status, date } = req.query;
            const offset = (page - 1) * limit;

            const where = {};
            if (customer_id) where.customer_id = parseInt(customer_id);
            if (barber_id) where.barber_id = parseInt(barber_id);
            if (status) where.status = status;
            if (date) {
                const startDate = new Date(date);
                startDate.setHours(0, 0, 0, 0);
                const endDate = new Date(date);
                endDate.setHours(23, 59, 59, 999);
                where.appointment_date = { [Op.between]: [startDate, endDate] };
            }

            const { count, rows } = await Appointment.findAndCountAll({
                where,
                include: appointmentIncludes,
                offset,
                limit: parseInt(limit),
                order: [['appointment_date', 'DESC']]
            });

            responseSuccess(res, {
                total: count,
                page: parseInt(page),
                limit: parseInt(limit),
                appointments: rows
            });
        } catch (error) {
            next(error);
        }
    }

    async getById(req, res, next) {
        try {
            const { id } = req.params;

            const appointment = await loadAppointmentWithRelations(id);

            if (!appointment) {
                throw new NotFoundError('Lịch hẹn không tồn tại');
            }

            responseSuccess(res, appointment);
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const { barber_id, appointment_date, appointment_time, services, notes } = req.body;
            const customer_id = req.user?.user_id;

            if (!customer_id) {
                throw new AuthorizationError('Cần đăng nhập để tạo lịch');
            }

            const barber = await Barber.findByPk(barber_id);
            if (!barber) {
                throw new NotFoundError('Thợ cắt không tồn tại');
            }

            const existingAppointment = await Appointment.findOne({
                where: {
                    barber_id,
                    appointment_date,
                    appointment_time,
                    status: { [Op.ne]: 'cancelled' }
                }
            });

            if (existingAppointment) {
                throw new ConflictError('Khung giờ đã được đặt trước');
            }

            const newAppointment = await Appointment.create({
                customer_id,
                barber_id,
                appointment_date,
                appointment_time,
                status: 'pending',
                notes,
                total_price: 0
            });

            let totalPrice = 0;
            if (services && services.length > 0) {
                for (const serviceId of services) {
                    const service = await Service.findByPk(serviceId);
                    if (!service) continue;
                    await AppointmentService.create({
                        appointment_id: newAppointment.appointment_id,
                        service_id: serviceId,
                        price_at_time: service.price,
                        quantity: 1
                    });
                    const priceNumber = parseFloat(service.price);
                    totalPrice += Number.isFinite(priceNumber) ? priceNumber : 0;
                }
            }

            await newAppointment.update({ total_price: totalPrice });

            logger.info(`Tạo lịch hẹn: ID ${newAppointment.appointment_id}`);

            const fullAppointment = await loadAppointmentWithRelations(newAppointment.appointment_id);

            responseSuccess(res, fullAppointment, 'Tạo lịch hẹn thành công', 201);
        } catch (error) {
            next(error);
        }
    }

    async updateStatus(req, res, next) {
        try {
            const { id } = req.params;
            const { status } = req.body;

            if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
                throw new ValidationError('Trạng thái không hợp lệ');
            }

            const appointment = await Appointment.findByPk(id);
            if (!appointment) {
                throw new NotFoundError('Lịch hẹn không tồn tại');
            }

            if (req.user.role !== 'admin' && appointment.customer_id !== req.user.user_id) {
                throw new AuthorizationError('Bạn không có quyền thay đổi lịch này');
            }

            await appointment.update({ status });

            logger.info(`Cập nhật trạng thái lịch hẹn ${id} thành ${status}`);

            const updatedAppointment = await loadAppointmentWithRelations(id);

            responseSuccess(res, updatedAppointment, 'Cập nhật trạng thái thành công');
        } catch (error) {
            next(error);
        }
    }

    async delete(req, res, next) {
        try {
            const { id } = req.params;

            const appointment = await Appointment.findByPk(id);
            if (!appointment) {
                throw new NotFoundError('Lịch hẹn không tồn tại');
            }

            if (req.user.role !== 'admin' && appointment.customer_id !== req.user.user_id) {
                throw new AuthorizationError('Bạn chỉ có thể hủy lịch của mình');
            }

            await appointment.update({ status: 'cancelled' });

            logger.info(`Hủy lịch hẹn: ID ${id}`);

            const canceled = await loadAppointmentWithRelations(id);

            responseSuccess(res, canceled, 'Hủy lịch hẹn thành công');
        } catch (error) {
            next(error);
        }
    }

    async getAvailableSlots(req, res, next) {
        try {
            const { barber_id, date } = req.query;

            if (!date) {
                throw new ValidationError('Ngày là thông tin bắt buộc');
            }

            const barber = await Barber.findByPk(barber_id);
            if (!barber) {
                throw new NotFoundError('Thợ cắt không tìm thấy');
            }

            const appointments = await Appointment.findAll({
                where: {
                    barber_id,
                    appointment_date: date,
                    status: { [Op.ne]: 'cancelled' }
                },
                attributes: ['appointment_time']
            });

            const bookedTimes = appointments.map(a => a.appointment_time);

            const slots = [];
            let currentTime = new Date(`2000-01-01 ${barber.working_start_time}`);
            const endTime = new Date(`2000-01-01 ${barber.working_end_time}`);

            while (currentTime < endTime) {
                const timeStr = currentTime.toTimeString().slice(0, 5);
                if (!bookedTimes.includes(timeStr)) {
                    slots.push(timeStr);
                }
                currentTime = new Date(currentTime.getTime() + 30 * 60000);
            }

            responseSuccess(res, { date, barber_id, slots });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AppointmentController();
