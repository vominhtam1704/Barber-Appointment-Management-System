const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const AppointmentService = sequelize.define('AppointmentService', {
    appt_service_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    appointment_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'appointments',
            key: 'appointment_id'
        }
    },
    service_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'services',
            key: 'service_id'
        }
    },
    price_at_time: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    quantity: {
        type: DataTypes.INTEGER,
        defaultValue: 1
    }
}, {
    tableName: 'appointment_services',
    timestamps: false,
    indexes: [
        { fields: ['appointment_id'] },
        { fields: ['service_id'] }
    ]
});

module.exports = AppointmentService;
