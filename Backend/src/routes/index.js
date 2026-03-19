const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const userRoutes = require('./users.routes');
const serviceRoutes = require('./services.routes');
const appointmentRoutes = require('./appointments.routes');
const barberRoutes = require('./barbers.routes');
const paymentRoutes = require('./payments.routes');

// Main API routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/services', serviceRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/barbers', barberRoutes);
router.use('/payments', paymentRoutes);

// Health check
router.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date() });
});

module.exports = router;
