const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Barber = sequelize.define('Barber', {
    barber_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'user_id'
        }
    },
    specialist: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    bio: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    rating: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 0.00
    },
    total_appointments: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    is_available: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    working_start_time: {
        type: DataTypes.TIME,
        defaultValue: '08:00:00'
    },
    working_end_time: {
        type: DataTypes.TIME,
        defaultValue: '18:00:00'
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
    tableName: 'barbers',
    timestamps: false,
    indexes: [
        { fields: ['user_id'] },
        { fields: ['rating'] }
    ]
});

module.exports = Barber;
