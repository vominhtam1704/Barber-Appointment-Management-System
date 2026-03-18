const User = require('./User');
const Barber = require('./Barber');
const Service = require('./Service');
const Appointment = require('./Appointment');
const AppointmentService = require('./AppointmentService');
const BarberSlot = require('./BarberSlot');
const Payment = require('./Payment');
const Review = require('./Review');
const Promotion = require('./Promotion');
const Log = require('./Log');

// Define Associations
// User associations
User.hasMany(Barber, { foreignKey: 'user_id', as: 'barber' });
User.hasMany(Appointment, { foreignKey: 'customer_id', as: 'appointments' });
User.hasMany(Log, { foreignKey: 'user_id', as: 'logs' });

// Barber associations
Barber.belongsTo(User, { foreignKey: 'user_id', as: 'userInfo' });
Barber.hasMany(Appointment, { foreignKey: 'barber_id', as: 'appointments' });
Barber.hasMany(BarberSlot, { foreignKey: 'barber_id', as: 'slots' });
Barber.hasMany(Review, { foreignKey: 'barber_id', as: 'reviews' });

// Service associations
Service.hasMany(AppointmentService, { foreignKey: 'service_id', as: 'appointments' });

// Appointment associations
Appointment.belongsTo(User, { foreignKey: 'customer_id', as: 'customer' });
Appointment.belongsTo(Barber, { foreignKey: 'barber_id', as: 'barber' });
Appointment.hasMany(AppointmentService, { foreignKey: 'appointment_id', as: 'services' });
Appointment.hasOne(Payment, { foreignKey: 'appointment_id', as: 'payment' });
Appointment.hasOne(Review, { foreignKey: 'appointment_id', as: 'review' });

// AppointmentService associations
AppointmentService.belongsTo(Appointment, { foreignKey: 'appointment_id', as: 'appointment' });
AppointmentService.belongsTo(Service, { foreignKey: 'service_id', as: 'service' });

// BarberSlot associations
BarberSlot.belongsTo(Barber, { foreignKey: 'barber_id', as: 'barber' });

// Payment associations
Payment.belongsTo(Appointment, { foreignKey: 'appointment_id', as: 'appointment' });
Payment.belongsTo(User, { foreignKey: 'customer_id', as: 'customer' });

// Review associations
Review.belongsTo(Appointment, { foreignKey: 'appointment_id', as: 'appointment' });
Review.belongsTo(Barber, { foreignKey: 'barber_id', as: 'barber' });
Review.belongsTo(User, { foreignKey: 'customer_id', as: 'customer' });

// Log associations
Log.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Promotion doesn't have associations in this schema

module.exports = {
    User,
    Barber,
    Service,
    Appointment,
    AppointmentService,
    BarberSlot,
    Payment,
    Review,
    Promotion,
    Log
};
