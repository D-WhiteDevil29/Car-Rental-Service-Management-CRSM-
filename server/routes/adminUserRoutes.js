const express = require('express');
const { getAllUsers, getUserById, updateUserById, deleteUserById, deleteAllUsers } = require('../controllers/adminUserController');
const authMiddleware = require('../middlewares/Auth.js');

const router = express.Router();
// Routes
router.get('/', authMiddleware, getAllUsers);
router.get('/:id', authMiddleware, getUserById);
router.put('/:id', authMiddleware, updateUserById);
router.delete('/:id', authMiddleware, deleteUserById);
router.delete('/', authMiddleware, deleteAllUsers);

module.exports = router;