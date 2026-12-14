const express = require('express');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const authMiddleware = require('../middlewares/Auth.js');

// Get all users (Admin only)
const getAllUsers = async (req, res) => {
    try {
        // Ensure the user is an admin
        if (!req.user.isAdmin) {
            return res.status(403).json({ success: false, message: 'Forbidden: Admin access required' });
        }

        const users = await User.find().select('-password');
        res.status(200).json({ success: true, message: 'All users fetched successfully', users });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal Server Error', error: error.message });
    }
};

// Get a user by ID (Admin or self)
const getUserById = async (req, res) => {
    try {
        const userId = req.params.id;

        // Ensure the user is an admin or accessing their own profile
        if (!req.user.isAdmin && req.user.id !== userId) {
            return res.status(403).json({ success: false, message: 'Forbidden: Cannot access other users' });
        }

        const user = await User.findById(userId).select('-password');
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.status(200).json({ success: true, message: 'User fetched successfully', user });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal Server Error', error: error.message });
    }
};

// Update a user by ID (Admin or self)
const updateUserById = async (req, res) => {
    try {
        const userId = req.params.id;

        // Ensure the user is an admin or updating their own profile
        if (!req.user.isAdmin && req.user.id !== userId) {
            return res.status(403).json({ success: false, message: 'Forbidden: Cannot update other users' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const { username, email, password, isAdmin, avatar } = req.body;

        // Update fields if provided
        user.username = username || user.username;
        user.email = email || user.email;
        user.avatar = avatar || user.avatar;

        // Only admins can update isAdmin status
        if (req.user.isAdmin && typeof isAdmin !== 'undefined') {
            user.isAdmin = isAdmin;
        }

        // Hash password if provided
        if (password) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(password, salt);
        }

        user.updatedAt = Date.now();
        await user.save();

        // Return updated user without password
        const updatedUser = await User.findById(userId).select('-password');
        res.status(200).json({ success: true, message: 'User updated successfully', user: updatedUser });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: 'Email already exists' });
        }
        res.status(500).json({ success: false, message: 'Internal Server Error', error: error.message });
    }
};

// Delete a user by ID (Admin or self)
const deleteUserById = async (req, res) => {
    try {
        const userId = req.params.id;

        // Ensure the user is an admin or deleting their own profile
        if (!req.user.isAdmin && req.user.id !== userId) {
            return res.status(403).json({ success: false, message: 'Forbidden: Cannot delete other users' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        await user.deleteOne();
        res.status(200).json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal Server Error', error: error.message });
    }
};

// Delete all users (Admin only, use with caution)
const deleteAllUsers = async (req, res) => {
    try {
        // Ensure the user is an admin
        if (!req.user.isAdmin) {
            return res.status(403).json({ success: false, message: 'Forbidden: Admin access required' });
        }

        await User.deleteMany({});
        res.status(200).json({ success: true, message: 'All users deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal Server Error', error: error.message });
    }
};

module.exports = { getAllUsers, getUserById, updateUserById, deleteUserById, deleteAllUsers };