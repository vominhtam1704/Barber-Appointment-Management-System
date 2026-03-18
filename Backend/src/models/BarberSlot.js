const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const BarberSlot = sequelize.define('BarberSlot', {
    slot_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    barber_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'barbers',
            key: 'barber_id'
        }
    },
    slot_date: {
        type: DataTypes.DATE,
        allowNull: false
    },
    slot_time: {
        type: DataTypes.TIME,
        allowNull: false
    },
    is_available: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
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
    tableName: 'barber_slots',
    timestamps: false,
    indexes: [
        { fields: ['barber_id'] },
        { fields: ['slot_date'] },
        { fields: ['is_available'] }
    ],
    uniqueKeys: {
        unique_barber_slot: {
            fields: ['barber_id', 'slot_date', 'slot_time']
        }
    }
});

module.exports = BarberSlot;
