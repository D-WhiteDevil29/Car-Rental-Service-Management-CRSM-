const express = require('express');
const jwt     = require('jsonwebtoken');
const { signupValidation, loginValidation } = require('../middlewares/AuthValidation.js');
const { signup, login, getUserById }        = require('../controllers/AuthController.js');
const auth = require('../middlewares/Auth.js');
const User = require('../models/User.js');

const router = express.Router();

router.post('/signup', signupValidation, signup);
router.post('/login',  loginValidation,  login);

router.get('/current-user/:id', auth, getUserById);

// Re-reads from DB so that role changes (isAdmin, isSuperAdmin, canManageRoles)
// are reflected in the new token without requiring a full re-login.
router.get('/refresh', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const token = jwt.sign(
            {
                _id:            user._id,
                email:          user.email,
                username:       user.username,
                isAdmin:        user.isAdmin,
                isSuperAdmin:   user.isSuperAdmin   || false,
                canManageRoles: user.canManageRoles  || false,
                tokenVersion:   user.tokenVersion   ?? 0,
            },
            process.env.JWT_SECRET_KEY,
            { expiresIn: '1y' },
        );

        // Return refreshed user data so the client can update localStorage in one shot
        const { password: _, ...userData } = user.toObject();
        return res.json({ success: true, jwtToken: token, user: userData });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
