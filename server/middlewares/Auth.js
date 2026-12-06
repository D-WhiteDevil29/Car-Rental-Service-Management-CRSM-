// backend/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

const ensureAuthenticated = (req, res, next) => {
    // Get token from Authorization header
    let token = req.header('Authorization');
    if (token && token.startsWith('Bearer ')) {
        token = token.replace('Bearer ', '');
    } else {
        // Fallback to cookies (optional)
        token = req.cookies.jwtToken;
    }

    if (!token) {
        return res.status(401).json({ message: 'Unauthorized, JWT token is required' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
        req.user = decoded; // { _id, email, username, isAdmin, iat, exp }
        next();
    } catch (error) {
        console.error('Token verification error:', error);
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Unauthorized, JWT token is expired' });
        }
        return res.status(401).json({ message: 'Unauthorized, JWT token is invalid' });
    }
};

module.exports = ensureAuthenticated;