const express = require('express');
const router = express.Router();
const ServiceController = require('../controllers/ServiceController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

router.get('/', ServiceController.getAll);

router.get('/:id', ServiceController.getById);

router.post('/', authenticate, authorize(['admin']), ServiceController.create);

router.put('/:id', authenticate, authorize(['admin']), ServiceController.update);

router.delete('/:id', authenticate, authorize(['admin']), ServiceController.delete);

module.exports = router;
