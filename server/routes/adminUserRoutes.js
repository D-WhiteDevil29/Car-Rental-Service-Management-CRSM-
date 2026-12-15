const express = require('express');
const {
    getAllUsers,
    getUserById,
    updateUserById,
    deleteUserById,
    deleteAllUsers,
    toggleRole,
    toggleManageRoles,
    getAuditLogs,
} = require('../controllers/adminUserController');
const auth = require('../middlewares/Auth.js');

const router = express.Router();

// ── Specific paths first (must come before /:id) ─────────────────────────────
router.get('/audit-logs',           auth, getAuditLogs);

// ── Collection ───────────────────────────────────────────────────────────────
router.get('/',                     auth, getAllUsers);
router.delete('/',                  auth, deleteAllUsers);

// ── Individual user ───────────────────────────────────────────────────────────
router.get('/:id',                  auth, getUserById);
router.put('/:id',                  auth, updateUserById);
router.delete('/:id',               auth, deleteUserById);

// ── Role management (SuperAdmin / canManageRoles only) ────────────────────────
router.patch('/:id/role',           auth, toggleRole);
router.patch('/:id/manage-roles',   auth, toggleManageRoles);

module.exports = router;
