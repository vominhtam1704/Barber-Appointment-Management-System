const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Appointment = sequelize.define('Appointment', {
    appointment_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    customer_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'user_id'
        }
    },
    barber_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'barbers',
            key: 'barber_id'
        }
    },
    appointment_date: {
        type: DataTypes.DATE,
        allowNull: false
    },
    appointment_time: {
        type: DataTypes.TIME,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('pending', 'confirmed', 'completed', 'cancelled'),
        defaultValue: 'pending'
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    total_price: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    discount_amount: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'appointments',
    timestamps: false,
    indexes: [
        { fields: ['customer_id'] },
        { fields: ['barber_id'] },
        { fields: ['status'] },
        { fields: ['appointment_date'] }
    ],
    uniqueKeys: {
        unique_barber_slot: {
            fields: ['barber_id', 'appointment_date', 'appointment_time']
        }
    }
});

module.exports = Appointment;
