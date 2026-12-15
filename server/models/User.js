const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        minlength: 6,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
        select: false,          // never returned unless explicitly asked
    },
    isAdmin: {
        type: Boolean,
        default: false,
    },
    isSuperAdmin: {
        type: Boolean,
        default: false,
    },
    // Admins that a SuperAdmin has authorised to toggle other users' admin status
    canManageRoles: {
        type: Boolean,
        default: false,
    },
    // Incremented on every role change; forces a silent JWT refresh for the
    // affected user so their new permissions take effect immediately.
    tokenVersion: {
        type: Number,
        default: 0,
    },
    avatar: {
        type: String,
    },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
module.exports = User;
