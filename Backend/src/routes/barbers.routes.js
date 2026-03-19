const express = require('express');
const router = express.Router();
const BarberController = require('../controllers/BarberController');

router.get('/', BarberController.getAll);

module.exports = router;
