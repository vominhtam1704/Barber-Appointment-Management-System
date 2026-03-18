const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');
const validationMiddleware = require('../middlewares/validationMiddleware');
const authValidator = require('../validators/authValidator');

router.post('/register',
    validationMiddleware(authValidator.register),
    (req, res, next) => {
        req.body = req.validatedBody;
        next();
    },
    AuthController.register
);

router.post('/login',
    validationMiddleware(authValidator.login),
    (req, res, next) => {
        req.body = req.validatedBody;
        next();
    },
    AuthController.login
);

router.post('/refresh-token', AuthController.refreshToken);

router.post('/logout', AuthController.logout);

module.exports = router;
