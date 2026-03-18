# Barber Appointment System - Code Examples & Implementation Guide

## PHẦN I: BACKEND CODE EXAMPLES

### 1. Model Structure (Sequelize)

#### User Model (src/models/User.js)
```javascript
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
    user_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    email: {
        type: DataTypes.STRING(100),
        unique: true,
        allowNull: false,
        validate: {
            isEmail: true
        }
    },
    phone: {
        type: DataTypes.STRING(20),
        unique: true,
        allowNull: false
    },
    full_name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    role: {
        type: DataTypes.ENUM('customer', 'barber', 'admin'),
        defaultValue: 'customer'
    },
    profile_picture_url: DataTypes.STRING(255),
    address: DataTypes.STRING(255),
    city: DataTypes.STRING(50),
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    email_verified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    phone_verified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    tableName: 'users',
    timestamps: true
});

// Hooks for password hashing
User.beforeCreate(async (user) => {
    user.password_hash = await bcrypt.hash(user.password_hash, 10);
});

// Instance method to check password
User.prototype.verifyPassword = async function(password) {
    return await bcrypt.compare(password, this.password_hash);
};

module.exports = User;
```

#### Appointment Model (src/models/Appointment.js)
```javascript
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
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    appointment_time: {
        type: DataTypes.TIME,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('pending', 'confirmed', 'completed', 'cancelled', 'no_show'),
        defaultValue: 'pending'
    },
    total_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    notes: DataTypes.TEXT,
    cancellation_reason: DataTypes.STRING(255),
    rating_given: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    tableName: 'appointments',
    timestamps: true
});

module.exports = Appointment;
```

---

### 2. Controller Implementation

#### AuthController (src/controllers/AuthController.js)
```javascript
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { ValidationError, AuthenticationError } = require('../utils/errorHandler');
const logger = require('../utils/logger');

class AuthController {
    async register(req, res, next) {
        try {
            const { email, phone, full_name, password, role } = req.body;

            // Check if user already exists
            const existingUser = await User.findOne({ 
                where: { email } 
            });
            if (existingUser) {
                throw new ValidationError('Email already in use');
            }

            // Create user
            const user = await User.create({
                email,
                phone,
                full_name,
                password_hash: password,
                role: role || 'customer'
            });

            logger.info(`New user registered: ${email}`);

            res.status(201).json({
                success: true,
                status: 201,
                message: 'User registered successfully',
                data: {
                    user_id: user.user_id,
                    email: user.email,
                    full_name: user.full_name
                }
            });
        } catch (error) {
            next(error);
        }
    }

    async login(req, res, next) {
        try {
            const { email, password } = req.body;

            // Validate input
            if (!email || !password) {
                throw new ValidationError('Email and password are required');
            }

            // Find user
            const user = await User.findOne({ where: { email } });
            if (!user) {
                throw new AuthenticationError('Invalid credentials');
            }

            // Verify password
            const isPasswordValid = await user.verifyPassword(password);
            if (!isPasswordValid) {
                throw new AuthenticationError('Invalid credentials');
            }

            // Generate tokens
            const accessToken = this.generateAccessToken(user);
            const refreshToken = this.generateRefreshToken(user);

            logger.info(`User logged in: ${email}`);

            res.json({
                success: true,
                status: 200,
                message: 'Login successful',
                data: {
                    user_id: user.user_id,
                    email: user.email,
                    full_name: user.full_name,
                    role: user.role,
                    accessToken,
                    refreshToken,
                    expiresIn: '1h'
                }
            });
        } catch (error) {
            next(error);
        }
    }

    async refreshToken(req, res, next) {
        try {
            const { refreshToken } = req.body;

            if (!refreshToken) {
                throw new AuthenticationError('Refresh token required');
            }

            // Verify refresh token
            const decoded = jwt.verify(
                refreshToken,
                process.env.REFRESH_TOKEN_SECRET
            );

            const user = await User.findByPk(decoded.id);
            if (!user) {
                throw new AuthenticationError('User not found');
            }

            const newAccessToken = this.generateAccessToken(user);

            res.json({
                success: true,
                status: 200,
                message: 'Token refreshed',
                data: {
                    accessToken: newAccessToken,
                    expiresIn: '1h'
                }
            });
        } catch (error) {
            next(error);
        }
    }

    generateAccessToken(user) {
        return jwt.sign(
            {
                id: user.user_id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE || '1h' }
        );
    }

    generateRefreshToken(user) {
        return jwt.sign(
            { id: user.user_id },
            process.env.REFRESH_TOKEN_SECRET,
            { expiresIn: process.env.REFRESH_TOKEN_EXPIRE || '7d' }
        );
    }
}

module.exports = new AuthController();
```

#### AppointmentController (src/controllers/AppointmentController.js)
```javascript
const { Appointment, Barber, Service, BarberSlot, User } = require('../models');
const { sequelize } = require('../config/database');
const { ValidationError, NotFoundError, ConflictError } = require('../utils/errorHandler');
const logger = require('../utils/logger');

class AppointmentController {
    async getAll(req, res, next) {
        try {
            const { page = 1, limit = 20, status, barber_id, customer_id } = req.query;
            const offset = (page - 1) * limit;

            const where = {};
            if (status) where.status = status;
            if (barber_id) where.barber_id = barber_id;
            if (customer_id) where.customer_id = customer_id;

            const { count, rows } = await Appointment.findAndCountAll({
                where,
                include: [
                    { model: User, as: 'Customer' },
                    { model: Barber, as: 'Barber' }
                ],
                order: [['appointment_date', 'DESC']],
                limit: parseInt(limit),
                offset: parseInt(offset)
            });

            res.json({
                success: true,
                status: 200,
                data: {
                    items: rows,
                    pagination: {
                        page: parseInt(page),
                        limit: parseInt(limit),
                        total: count,
                        pages: Math.ceil(count / limit)
                    }
                }
            });
        } catch (error) {
            next(error);
        }
    }

    async getById(req, res, next) {
        try {
            const { id } = req.params;

            const appointment = await Appointment.findByPk(id, {
                include: [
                    { model: User, as: 'Customer' },
                    { model: Barber, as: 'Barber' },
                    { model: Service, through: 'AppointmentService' }
                ]
            });

            if (!appointment) {
                throw new NotFoundError('Appointment not found');
            }

            res.json({
                success: true,
                status: 200,
                data: appointment
            });
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        const transaction = await sequelize.transaction();
        try {
            const { barber_id, customer_id, appointment_date, appointment_time, service_ids, notes } = req.body;

            // Validate inputs
            if (!barber_id || !customer_id || !appointment_date || !appointment_time) {
                throw new ValidationError('Missing required fields');
            }

            // Check barber exists
            const barber = await Barber.findByPk(barber_id);
            if (!barber) {
                throw new NotFoundError('Barber not found');
            }

            // Check slot availability
            const existingSlot = await Appointment.findOne({
                where: {
                    barber_id,
                    appointment_date,
                    appointment_time,
                    status: ['pending', 'confirmed']
                }
            });
            if (existingSlot) {
                throw new ConflictError('This time slot is already booked');
            }

            // Get services and calculate total price
            const services = await Service.findAll({
                where: { service_id: service_ids }
            });
            const total_price = services.reduce((sum, s) => sum + parseFloat(s.price), 0);

            // Create appointment
            const appointment = await Appointment.create({
                barber_id,
                customer_id,
                appointment_date,
                appointment_time,
                total_price,
                notes,
                status: 'pending'
            }, { transaction });

            // Create appointment services
            const appointmentServices = service_ids.map(serviceId => ({
                appointment_id: appointment.appointment_id,
                service_id: serviceId,
                price_at_time: services.find(s => s.service_id === serviceId).price,
                quantity: 1
            }));
            await sequelize.models.AppointmentService.bulkCreate(appointmentServices, { transaction });

            // Mark slot as unavailable
            await BarberSlot.update(
                { is_available: false },
                {
                    where: { barber_id, slot_date: appointment_date, slot_time: appointment_time },
                    transaction
                }
            );

            await transaction.commit();

            logger.info(`Appointment created: ${appointment.appointment_id}`);

            res.status(201).json({
                success: true,
                status: 201,
                message: 'Appointment created successfully',
                data: appointment
            });
        } catch (error) {
            await transaction.rollback();
            next(error);
        }
    }

    async updateStatus(req, res, next) {
        try {
            const { id } = req.params;
            const { status } = req.body;

            const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled', 'no_show'];
            if (!validStatuses.includes(status)) {
                throw new ValidationError('Invalid status');
            }

            const appointment = await Appointment.findByPk(id);
            if (!appointment) {
                throw new NotFoundError('Appointment not found');
            }

            const oldStatus = appointment.status;
            appointment.status = status;
            await appointment.save();

            // If cancelled, release the slot
            if (status === 'cancelled' && oldStatus !== 'cancelled') {
                await BarberSlot.update(
                    { is_available: true },
                    {
                        where: {
                            barber_id: appointment.barber_id,
                            slot_date: appointment.appointment_date,
                            slot_time: appointment.appointment_time
                        }
                    }
                );
            }

            logger.info(`Appointment ${id} status changed from ${oldStatus} to ${status}`);

            res.json({
                success: true,
                status: 200,
                message: 'Appointment updated successfully',
                data: appointment
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AppointmentController();
```

---

### 3. Route Definition

#### Routes (src/routes/index.js)
```javascript
const express = require('express');
const router = express.Router();

// Import route files
const authRoutes = require('./auth.routes');
const userRoutes = require('./users.routes');
const appointmentRoutes = require('./appointments.routes');
const barberRoutes = require('./barbers.routes');
const serviceRoutes = require('./services.routes');
const reviewRoutes = require('./reviews.routes');

// Use routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/barbers', barberRoutes);
router.use('/services', serviceRoutes);
router.use('/reviews', reviewRoutes);

module.exports = router;
```

#### Appointments Routes (src/routes/appointments.routes.js)
```javascript
const express = require('express');
const router = express.Router();
const AppointmentController = require('../controllers/AppointmentController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');
const { validateAppointment } = require('../validators/appointmentValidator');

router.get('/', 
    authenticate,
    AppointmentController.getAll
);

router.get('/:id',
    authenticate,
    AppointmentController.getById
);

router.post('/',
    authenticate,
    validateAppointment,
    AppointmentController.create
);

router.patch('/:id/status',
    authenticate,
    authorize(['admin', 'barber']),
    AppointmentController.updateStatus
);

router.delete('/:id',
    authenticate,
    AppointmentController.delete
);

module.exports = router;
```

---

### 4. Middleware Implementation

#### Auth Middleware (src/middlewares/authMiddleware.js)
```javascript
const jwt = require('jsonwebtoken');
const { AuthenticationError, AuthorizationError } = require('../utils/errorHandler');

const authenticate = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            throw new AuthenticationError('No token provided');
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            next(new AuthenticationError('Token expired'));
        } else {
            next(new AuthenticationError('Invalid token'));
        }
    }
};

const authorize = (roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            next(new AuthorizationError('Insufficient permissions'));
        } else {
            next();
        }
    };
};

module.exports = { authenticate, authorize };
```

#### Error Handler Middleware (src/middlewares/errorHandler.js)
```javascript
const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
    logger.error(`Error: ${err.message}`, { stack: err.stack });

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal server error';

    res.status(statusCode).json({
        success: false,
        status: statusCode,
        message,
        errors: err.errors || [],
        timestamp: new Date().toISOString()
    });
};

module.exports = errorHandler;
```

---

## PHẦN II: FRONTEND CODE EXAMPLES

### 1. Redux Store Setup

#### Redux Store (src/redux/store.js)
```javascript
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import appointmentReducer from './slices/appointmentSlice';
import barberReducer from './slices/barberSlice';
import serviceReducer from './slices/serviceSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        appointments: appointmentReducer,
        barbers: barberReducer,
        services: serviceReducer
    }
});

export default store;
```

#### Auth Slice (src/redux/slices/authSlice.js)
```javascript
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const login = createAsyncThunk(
    'auth/login',
    async ({ email, password }, { rejectWithValue }) => {
        try {
            const response = await api.post('/auth/login', { email, password });
            const { accessToken, refreshToken, user } = response.data.data;
            
            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
            
            return { user, accessToken };
        } catch (error) {
            return rejectWithValue(error.response.data);
        }
    }
);

export const register = createAsyncThunk(
    'auth/register',
    async (userData, { rejectWithValue }) => {
        try {
            const response = await api.post('/auth/register', userData);
            return response.data.data;
        } catch (error) {
            return rejectWithValue(error.response.data);
        }
    }
);

const initialState = {
    user: null,
    token: localStorage.getItem('accessToken'),
    loading: false,
    error: null
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    extraReducers: (builder) => {
        builder
            .addCase(login.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.token = action.payload.accessToken;
            })
            .addCase(login.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message;
            });
    }
});

export default authSlice.reducer;
```

---

### 2. React Components

#### Login Component (src/pages/Login.jsx)
```javascript
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { login } from '../redux/slices/authSlice';

export default function Login() {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [errors, setErrors] = useState({});
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading, error } = useSelector(state => state.auth);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.email) newErrors.email = 'Email is required';
        if (!formData.password) newErrors.password = 'Password is required';
        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const newErrors = validateForm();
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        const result = await dispatch(login(formData));
        if (result.meta.requestStatus === 'fulfilled') {
            navigate('/dashboard');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
            <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Login</h1>
                
                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                            placeholder="your@email.com"
                        />
                        {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                    </div>

                    <div className="mb-6">
                        <label className="block text-gray-700 font-bold mb-2">Password</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                            placeholder="••••••••"
                        />
                        {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-500 text-white font-bold py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50"
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <p className="text-center text-gray-600 mt-4">
                    Don't have an account? <a href="/register" className="text-blue-500 hover:underline">Register</a>
                </p>
            </div>
        </div>
    );
}
```

#### Booking Wizard Component (src/components/Appointment/BookingWizard.jsx)
```javascript
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import api from '../../services/api';

export default function BookingWizard() {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        barber_id: null,
        service_ids: [],
        appointment_date: '',
        appointment_time: ''
    });

    const [barbers, setBarbers] = useState([]);
    const [services, setServices] = useState([]);
    const [availableSlots, setAvailableSlots] = useState([]);
    const [totalPrice, setTotalPrice] = useState(0);
    const [loading, setLoading] = useState(false);

    const { user } = useSelector(state => state.auth);

    useEffect(() => {
        fetchBarbers();
        fetchServices();
    }, []);

    useEffect(() => {
        calculatePrice();
    }, [formData.service_ids]);

    useEffect(() => {
        if (formData.barber_id && formData.appointment_date) {
            fetchAvailableSlots();
        }
    }, [formData.barber_id, formData.appointment_date]);

    const fetchBarbers = async () => {
        try {
            const response = await api.get('/barbers');
            setBarbers(response.data.data);
        } catch (error) {
            console.error('Failed to fetch barbers:', error);
        }
    };

    const fetchServices = async () => {
        try {
            const response = await api.get('/services');
            setServices(response.data.data);
        } catch (error) {
            console.error('Failed to fetch services:', error);
        }
    };

    const fetchAvailableSlots = async () => {
        try {
            setLoading(true);
            const response = await api.get(
                `/appointments/barber/${formData.barber_id}/slots?date=${formData.appointment_date}`
            );
            setAvailableSlots(response.data.data);
        } catch (error) {
            console.error('Failed to fetch slots:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculatePrice = () => {
        const price = services
            .filter(s => formData.service_ids.includes(s.service_id))
            .reduce((sum, s) => sum + s.price, 0);
        setTotalPrice(price);
    };

    const handleBarberSelect = (barber_id) => {
        setFormData(prev => ({
            ...prev,
            barber_id,
            appointment_date: '',
            appointment_time: ''
        }));
    };

    const handleServiceToggle = (service_id) => {
        setFormData(prev => ({
            ...prev,
            service_ids: prev.service_ids.includes(service_id)
                ? prev.service_ids.filter(id => id !== service_id)
                : [...prev.service_ids, service_id]
        }));
    };

    const handleDateChange = (e) => {
        setFormData(prev => ({
            ...prev,
            appointment_date: e.target.value,
            appointment_time: ''
        }));
    };

    const handleTimeSelect = (time) => {
        setFormData(prev => ({
            ...prev,
            appointment_time: time
        }));
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);
            await api.post('/appointments', {
                customer_id: user.user_id,
                barber_id: formData.barber_id,
                service_ids: formData.service_ids,
                appointment_date: formData.appointment_date,
                appointment_time: formData.appointment_time
            });
            alert('Appointment booked successfully!');
            // Redirect to appointments page
        } catch (error) {
            alert('Failed to book appointment: ' + error.response.data.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6">
            <div className="bg-white rounded-lg shadow-lg p-8">
                <h1 className="text-3xl font-bold mb-8">Book Your Appointment</h1>

                {/* Step 1: Select Barber */}
                {step === 1 && (
                    <div>
                        <h2 className="text-xl font-bold mb-4">Step 1: Choose a Barber</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {barbers.map(barber => (
                                <div
                                    key={barber.barber_id}
                                    onClick={() => handleBarberSelect(barber.barber_id)}
                                    className={`p-4 border-2 rounded-lg cursor-pointer ${
                                        formData.barber_id === barber.barber_id
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-gray-300'
                                    }`}
                                >
                                    <h3 className="font-bold">{barber.name}</h3>
                                    <p className="text-sm text-gray-600">{barber.specialization}</p>
                                    <div className="flex items-center mt-2">
                                        <span className="text-yellow-500">★ {barber.rating}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button
                            onClick={() => setStep(2)}
                            disabled={!formData.barber_id}
                            className="mt-6 bg-blue-500 text-white px-6 py-2 rounded-lg disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                )}

                {/* Step 2: Select Services */}
                {step === 2 && (
                    <div>
                        <h2 className="text-xl font-bold mb-4">Step 2: Select Services</h2>
                        <div className="space-y-2">
                            {services.map(service => (
                                <label key={service.service_id} className="flex items-center p-3 border rounded-lg">
                                    <input
                                        type="checkbox"
                                        checked={formData.service_ids.includes(service.service_id)}
                                        onChange={() => handleServiceToggle(service.service_id)}
                                        className="mr-3"
                                    />
                                    <span className="flex-1">{service.service_name}</span>
                                    <span className="font-bold">{service.price.toLocaleString()} VND</span>
                                </label>
                            ))}
                        </div>
                        <div className="mt-6 flex justify-between">
                            <button
                                onClick={() => setStep(1)}
                                className="bg-gray-500 text-white px-6 py-2 rounded-lg"
                            >
                                Back
                            </button>
                            <div>
                                <p className="text-right mb-2">
                                    <strong>Total: {totalPrice.toLocaleString()} VND</strong>
                                </p>
                                <button
                                    onClick={() => setStep(3)}
                                    disabled={formData.service_ids.length === 0}
                                    className="bg-blue-500 text-white px-6 py-2 rounded-lg disabled:opacity-50"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 3: Select Date & Time */}
                {step === 3 && (
                    <div>
                        <h2 className="text-xl font-bold mb-4">Step 3: Choose Date & Time</h2>
                        
                        <div className="mb-6">
                            <label className="block font-bold mb-2">Date</label>
                            <input
                                type="date"
                                value={formData.appointment_date}
                                onChange={handleDateChange}
                                min={new Date().toISOString().split('T')[0]}
                                className="w-full px-4 py-2 border rounded-lg"
                            />
                        </div>

                        {loading ? (
                            <p>Loading available slots...</p>
                        ) : (
                            <div>
                                <label className="block font-bold mb-2">Time</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {availableSlots.map(slot => (
                                        <button
                                            key={slot.slot_id}
                                            onClick={() => handleTimeSelect(slot.slot_time)}
                                            className={`p-2 border rounded-lg ${
                                                formData.appointment_time === slot.slot_time
                                                    ? 'bg-blue-500 text-white'
                                                    : 'bg-white'
                                            }`}
                                        >
                                            {slot.slot_time}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="mt-6 flex justify-between">
                            <button
                                onClick={() => setStep(2)}
                                className="bg-gray-500 text-white px-6 py-2 rounded-lg"
                            >
                                Back
                            </button>
                            <button
                                onClick={() => setStep(4)}
                                disabled={!formData.appointment_time}
                                className="bg-blue-500 text-white px-6 py-2 rounded-lg disabled:opacity-50"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 4: Review & Confirm */}
                {step === 4 && (
                    <div>
                        <h2 className="text-xl font-bold mb-4">Step 4: Review Your Booking</h2>
                        
                        <div className="bg-gray-50 p-4 rounded-lg mb-6 space-y-3">
                            <p><strong>Barber:</strong> {barbers.find(b => b.barber_id === formData.barber_id)?.name}</p>
                            <p><strong>Date:</strong> {new Date(formData.appointment_date).toLocaleDateString()}</p>
                            <p><strong>Time:</strong> {formData.appointment_time}</p>
                            <p><strong>Services:</strong> {formData.service_ids.length} selected</p>
                            <p><strong>Total Price:</strong> {totalPrice.toLocaleString()} VND</p>
                        </div>

                        <div className="flex justify-between">
                            <button
                                onClick={() => setStep(3)}
                                className="bg-gray-500 text-white px-6 py-2 rounded-lg"
                            >
                                Back
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className="bg-green-500 text-white px-6 py-2 rounded-lg disabled:opacity-50"
                            >
                                {loading ? 'Booking...' : 'Confirm Booking'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
```

---

### 3. API Service

#### API Service (src/services/api.js)
```javascript
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
    baseURL: API_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('accessToken');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
```

---

## PHẦN III: API REQUEST EXAMPLES

### Using Postman/cURL

```bash
# 1. Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "customer1@example.com",
    "password": "password123"
  }'

# Response:
{
  "success": true,
  "status": 200,
  "message": "Login successful",
  "data": {
    "user_id": 1,
    "email": "customer1@example.com",
    "full_name": "Nguyễn Văn A",
    "role": "customer",
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "1h"
  }
}

# 2. Get all barbers
curl -X GET http://localhost:5000/api/v1/barbers \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# 3. Create appointment
curl -X POST http://localhost:5000/api/v1/appointments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "barber_id": 1,
    "customer_id": 1,
    "service_ids": [1, 2],
    "appointment_date": "2024-02-15",
    "appointment_time": "10:00:00",
    "notes": "Tôi thích style hiện đại"
  }'

# 4. Get available slots
curl -X GET "http://localhost:5000/api/v1/appointments/barber/1/slots?date=2024-02-15" \
  -H "Authorization: Bearer TOKEN"

# 5. Leave review
curl -X POST http://localhost:5000/api/v1/reviews \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "appointment_id": 1,
    "rating": 5,
    "comment": "Dịch vụ tuyệt vời!"
  }'
```

---

## PHẦN IV: TESTING EXAMPLES

### Backend Unit Tests (Jest)

```javascript
// tests/auth.test.js
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');

describe('Auth Controller', () => {
    beforeAll(async () => {
        // Setup
    });

    afterAll(async () => {
        // Cleanup
    });

    test('Register should create new user', async () => {
        const response = await request(app)
            .post('/api/v1/auth/register')
            .send({
                email: 'test@example.com',
                phone: '0912345678',
                full_name: 'Test User',
                password: 'password123',
                role: 'customer'
            });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.email).toBe('test@example.com');
    });

    test('Login should return token', async () => {
        const response = await request(app)
            .post('/api/v1/auth/login')
            .send({
                email: 'customer1@example.com',
                password: 'password123'
            });

        expect(response.status).toBe(200);
        expect(response.body.data.accessToken).toBeDefined();
    });

    test('Login with wrong password should fail', async () => {
        const response = await request(app)
            .post('/api/v1/auth/login')
            .send({
                email: 'customer1@example.com',
                password: 'wrongpassword'
            });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });
});
```

---

**File này chứa các mẫu code thực tế sử dụng trong dự án. Bạn có thể dùng làm template cho development.**
