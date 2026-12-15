const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const User   = require('../models/User.js');

const signup = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(409).json({ success: false, message: 'User already exists, please login' });
        }

        const user = new User({ username, email, password });
        user.password = await bcrypt.hash(password, 10);
        await user.save();

        return res.status(201).json({ success: true, message: 'Account created successfully!' });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal server error', error: err.message });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const jwtToken = jwt.sign(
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

        const { password: _, ...userData } = user.toObject();

        return res.status(200).json({
            success: true,
            message: 'Logged in successfully!',
            jwtToken,
            user: userData,
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal server error', error: err.message });
    }
};

const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        return res.status(200).json({ success: true, user });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal server error', error: err.message });
    }
};

const updateProfile = async (req, res) => {
    try {
        const targetId = req.params.id;

        if (req.user._id.toString() !== targetId && !req.user.isAdmin) {
            return res.status(403).json({ success: false, message: 'You can only update your own profile' });
        }

        const user = await User.findById(targetId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const { username, email, avatar } = req.body;

        if (username) user.username = username;
        if (avatar)   user.avatar   = avatar;

        if (email && email !== user.email) {
            const taken = await User.findOne({ email, _id: { $ne: targetId } });
            if (taken) {
                return res.status(400).json({ success: false, message: 'Email already in use' });
            }
            user.email = email;
        }

        await user.save();

        const { password: _, ...userData } = user.toObject();
        return res.status(200).json({ success: true, message: 'Profile updated', user: userData });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ success: false, message: 'Email already in use' });
        }
        return res.status(500).json({ success: false, message: 'Internal server error', error: err.message });
    }
};

module.exports = { signup, login, getUserById, updateProfile };
