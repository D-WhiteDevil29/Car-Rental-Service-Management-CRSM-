const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require("../models/User.js"); // Adjust the path to your User model

const signup = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const user = await User.findOne({ email });
        if (user) {
            return res.status(409).json({
                message: 'User already exists, please login',
                success: false
            });
        }

        const userModel = new User({ username, email, password });
        userModel.password = await bcrypt.hash(password, 10);
        await userModel.save();

        res.status(201).json({
            message: "Account created successfully!",
            success: true
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email }).select("+password"); // Ensure password is fetched for comparison

        if (!user) {
            return res.status(401).json({
                message: "Authentication failed, email or password is incorrect",
                success: false
            });
        }

        const isPassEqual = await bcrypt.compare(password, user.password);
        if (!isPassEqual) {
            return res.status(401).json({
                message: "Authentication failed, email or password is incorrect",
                success: false
            });
        }

        // Create JWT token
        const jwtToken = jwt.sign(
            { _id: user._id, email: user.email, username: user.username, isAdmin: user.isAdmin },
            process.env.JWT_SECRET_KEY,
            { expiresIn: "1y" }
        );

        // Exclude the password from the user object before sending
        const { password: _, ...userData } = user.toObject();

        // Send response
        res.status(200).json({
            message: "Logged in successfully!",
            success: true,
            jwtToken,
            user: userData, // Send full user object (excluding password)
        });

    } catch (err) {
        console.error("Login Error:", err);
        res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};

// Get a user by ID from MongoDB
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("-password"); // Exclude password field
        if (user) {
            res.status(200).json({ success: true, message: "User fetched successfully !!!", user });
        } else {
            res.status(404).json({ success: false, message: "User not found !!!" });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error !!!", error });
    }
};


module.exports = {
    signup,
    login,
    getUserById
};
