// import express from "express";
// import { signupValidation } from '../middlewares/AuthValidation.js';
// import { signup } from "../controllers/AuthController.js";
const express = require('express');
const { signupValidation, loginValidation } = require('../middlewares/AuthValidation.js');
const { signup, login, getUserById } = require('../controllers/AuthController.js');
const ensureAuthenticated = require('../middlewares/Auth.js');
const User = require('../models/User.js');

const router = express.Router();

router.post('/login', loginValidation, login);

router.post('/signup', signupValidation, signup);

router.get('/current-user/:id', getUserById);
router.get('/refresh', ensureAuthenticated, (req, res) => {
    const token = jwt.sign({ _id: req.user._id }, process.env.JWT_SECRET_KEY, { expiresIn: '24h' });
    res.json({ jwtToken: token });
});

module.exports = router;