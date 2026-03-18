const express = require('express');
const router = express.Router();
const AppointmentController = require('../controllers/AppointmentController');
const { authenticate } = require('../middlewares/authMiddleware');

router.get('/', authenticate, AppointmentController.getAll);

router.get('/available-slots', AppointmentController.getAvailableSlots);

router.get('/:id', authenticate, AppointmentController.getById);

router.post('/', authenticate, AppointmentController.create);

router.patch('/:id/status', authenticate, AppointmentController.updateStatus);

router.delete('/:id', authenticate, AppointmentController.delete);

module.exports = router;
