const express = require('express');
const jwt = require('jsonwebtoken');
const { signupValidation, loginValidation } = require('../middlewares/AuthValidation.js');
const { signup, login, getUserById } = require('../controllers/AuthController.js');
const auth = require('../middlewares/Auth.js');
const router = express.Router();

router.post('/signup', signupValidation, signup);
router.post('/login',  loginValidation,  login);

router.get('/current-user/:id', auth, getUserById);

router.get('/refresh', auth, (req, res) => {
    try {
        const token = jwt.sign(
            { _id: req.user._id, email: req.user.email, username: req.user.username, isAdmin: req.user.isAdmin },
            process.env.JWT_SECRET_KEY,
            { expiresIn: '1y' },
        );
        return res.json({ success: true, jwtToken: token });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
