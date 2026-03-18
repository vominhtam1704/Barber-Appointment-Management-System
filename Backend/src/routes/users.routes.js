const express = require('express');
const router = express.Router();
const UserController = require('../controllers/UserController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

router.get('/', authenticate, authorize(['admin']), UserController.getAll);

router.get('/:id', authenticate, UserController.getById);

router.put('/:id', authenticate, UserController.update);

router.delete('/:id', authenticate, authorize(['admin']), UserController.delete);

module.exports = router;
