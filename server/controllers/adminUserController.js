const bcrypt       = require('bcryptjs');
const User         = require('../models/User');
const AuditLog     = require('../models/AuditLog');

// ─── helpers ─────────────────────────────────────────────────────────────────

const canActor = (actor) =>
    actor.isSuperAdmin || actor.canManageRoles;

// ─── existing CRUD ───────────────────────────────────────────────────────────

const getAllUsers = async (req, res) => {
    try {
        if (!req.user.isAdmin) {
            return res.status(403).json({ success: false, message: 'Admin access required' });
        }
        const users = await User.find().sort({ createdAt: -1 });
        return res.status(200).json({ success: true, message: 'All users fetched successfully', users });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
    }
};

const getUserById = async (req, res) => {
    try {
        const userId = req.params.id;
        if (!req.user.isAdmin && req.user._id.toString() !== userId) {
            return res.status(403).json({ success: false, message: 'Forbidden: Cannot access other users' });
        }
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        return res.status(200).json({ success: true, message: 'User fetched successfully', user });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
    }
};

const updateUserById = async (req, res) => {
    try {
        const userId = req.params.id;
        if (!req.user.isAdmin && req.user._id.toString() !== userId) {
            return res.status(403).json({ success: false, message: 'Forbidden: Cannot update other users' });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const { username, email, password, avatar } = req.body;
        // isAdmin / isSuperAdmin / canManageRoles are intentionally excluded here —
        // they must go through toggleRole / toggleManageRoles so the audit log is created.

        if (username) user.username = username;
        if (email)    user.email    = email;
        if (avatar)   user.avatar   = avatar;

        if (password) {
            const salt    = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(password, salt);
        }

        await user.save();
        const { password: _, ...userData } = user.toObject();
        return res.status(200).json({ success: true, message: 'User updated successfully', user: userData });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ success: false, message: 'Email already exists' });
        }
        return res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
    }
};

const deleteUserById = async (req, res) => {
    try {
        const userId = req.params.id;
        if (!req.user.isAdmin && req.user._id.toString() !== userId) {
            return res.status(403).json({ success: false, message: 'Forbidden: Cannot delete other users' });
        }
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        if (user.isSuperAdmin) {
            return res.status(403).json({ success: false, message: 'Cannot delete SuperAdmin' });
        }
        await user.deleteOne();
        return res.status(200).json({ success: true, message: 'User deleted successfully' });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
    }
};

const deleteAllUsers = async (req, res) => {
    try {
        if (!req.user.isAdmin) {
            return res.status(403).json({ success: false, message: 'Admin access required' });
        }
        await User.deleteMany({ isSuperAdmin: { $ne: true } }); // never delete superAdmin
        return res.status(200).json({ success: true, message: 'Users deleted successfully' });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
    }
};

// ─── role management ─────────────────────────────────────────────────────────

/**
 * PATCH /admin/user/:id/role
 * Promote a user to Admin or demote an Admin to User.
 * Caller must be SuperAdmin or an admin with canManageRoles.
 */
const toggleRole = async (req, res) => {
    try {
        const actorId  = req.user._id;
        const targetId = req.params.id;

        // Re-read actor from DB (don't trust stale JWT claims for permission checks)
        const actor = await User.findById(actorId).select('username isSuperAdmin canManageRoles isAdmin');
        if (!actor) return res.status(401).json({ success: false, message: 'Actor not found' });

        if (!canActor(actor)) {
            return res.status(403).json({ success: false, message: 'Insufficient permissions to manage roles' });
        }
        if (actorId.toString() === targetId) {
            return res.status(400).json({ success: false, message: 'Cannot modify your own role' });
        }

        const target = await User.findById(targetId);
        if (!target) return res.status(404).json({ success: false, message: 'User not found' });

        if (target.isSuperAdmin) {
            return res.status(403).json({ success: false, message: 'SuperAdmin role cannot be modified' });
        }

        const newIsAdmin = !target.isAdmin;
        target.isAdmin   = newIsAdmin;
        // Revoke role-management permission automatically on demotion
        if (!newIsAdmin) target.canManageRoles = false;
        target.tokenVersion = (target.tokenVersion || 0) + 1;
        await target.save();

        // Audit trail
        await AuditLog.create({
            action:      newIsAdmin ? 'PROMOTED' : 'DEMOTED',
            performedBy: actorId,
            targetUser:  targetId,
            details:     `${actor.username} ${newIsAdmin ? 'promoted' : 'demoted'} ${target.username} ${newIsAdmin ? 'to Admin' : 'from Admin'}`,
            ipAddress:   req.ip,
        });

        // Real-time notification — target user's private room
        const io = req.app.get('io');
        io.to(`user:${targetId}`).emit('roleChanged', {
            newIsAdmin,
            newCanManageRoles: target.canManageRoles,
            message: newIsAdmin
                ? 'You have been granted Admin access.'
                : 'Your Admin access has been revoked.',
        });

        const { password: _, ...userData } = target.toObject();
        return res.status(200).json({
            success: true,
            message: `User ${newIsAdmin ? 'promoted to Admin' : 'demoted from Admin'}`,
            user: userData,
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
    }
};

/**
 * PATCH /admin/user/:id/manage-roles
 * Grant or revoke the "canManageRoles" permission on an Admin user.
 * Only SuperAdmin may call this.
 */
const toggleManageRoles = async (req, res) => {
    try {
        const actorId  = req.user._id;
        const targetId = req.params.id;

        const actor = await User.findById(actorId).select('isSuperAdmin username');
        if (!actor?.isSuperAdmin) {
            return res.status(403).json({ success: false, message: 'Only SuperAdmin can grant role-management permissions' });
        }
        if (actorId.toString() === targetId) {
            return res.status(400).json({ success: false, message: 'Cannot modify your own permissions' });
        }

        const target = await User.findById(targetId);
        if (!target) return res.status(404).json({ success: false, message: 'User not found' });

        if (!target.isAdmin) {
            return res.status(400).json({ success: false, message: 'User must already be an Admin before granting role-management access' });
        }
        if (target.isSuperAdmin) {
            return res.status(403).json({ success: false, message: 'SuperAdmin permissions cannot be modified' });
        }

        const newCanManage      = !target.canManageRoles;
        target.canManageRoles   = newCanManage;
        target.tokenVersion     = (target.tokenVersion || 0) + 1;
        await target.save();

        await AuditLog.create({
            action:      newCanManage ? 'MANAGE_ROLES_GRANTED' : 'MANAGE_ROLES_REVOKED',
            performedBy: actorId,
            targetUser:  targetId,
            details:     `${actor.username} ${newCanManage ? 'granted' : 'revoked'} role-management access for ${target.username}`,
            ipAddress:   req.ip,
        });

        const io = req.app.get('io');
        io.to(`user:${targetId}`).emit('roleChanged', {
            newIsAdmin:        target.isAdmin,
            newCanManageRoles: newCanManage,
            message: newCanManage
                ? 'You have been granted role-management permissions.'
                : 'Your role-management permissions have been revoked.',
        });

        const { password: _, ...userData } = target.toObject();
        return res.status(200).json({
            success: true,
            message: `Role-management ${newCanManage ? 'granted' : 'revoked'}`,
            user: userData,
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
    }
};

// ─── audit log ───────────────────────────────────────────────────────────────

/**
 * GET /admin/user/audit-logs
 * All admins may view. Supports ?page=1&limit=20&action=PROMOTED&search=name
 */
const getAuditLogs = async (req, res) => {
    try {
        if (!req.user.isAdmin) {
            return res.status(403).json({ success: false, message: 'Admin access required' });
        }

        const { page = 1, limit = 20, action } = req.query;
        const filter = {};
        if (action && action !== 'all') filter.action = action;

        const [logs, total] = await Promise.all([
            AuditLog.find(filter)
                .populate('performedBy', 'username email avatar isSuperAdmin')
                .populate('targetUser',  'username email avatar')
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(Number(limit)),
            AuditLog.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            logs,
            total,
            page:  Number(page),
            pages: Math.ceil(total / Number(limit)),
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    updateUserById,
    deleteUserById,
    deleteAllUsers,
    toggleRole,
    toggleManageRoles,
    getAuditLogs,
};
