const express = require('express');
const router = express.Router();
const PaymentController = require('../controllers/PaymentController');
const { authenticate } = require('../middlewares/authMiddleware');

router.post('/online', authenticate, PaymentController.payOnline);
router.post('/momo', authenticate, PaymentController.createMomoOrder);

module.exports = router;
