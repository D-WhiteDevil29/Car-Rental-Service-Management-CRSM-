/**
 * One-time seed: marks a user as SuperAdmin.
 *
 * Usage (from /server directory):
 *   node utils/seedSuperAdmin.js
 *
 * Safe to re-run — it only sets the flags, never duplicates or deletes.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User     = require('../models/User');

const SUPER_ADMIN_EMAIL = 'digvijaygshingare29@gmail.com';

(async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, { dbName: 'CRSM' });
        console.log('Connected to MongoDB Atlas');

        const user = await User.findOne({ email: SUPER_ADMIN_EMAIL });
        if (!user) {
            console.error(`\n❌  No account found for: ${SUPER_ADMIN_EMAIL}`);
            console.error('    Sign up with that email first, then re-run this script.\n');
            process.exit(1);
        }

        user.isAdmin        = true;
        user.isSuperAdmin   = true;
        user.canManageRoles = true;
        await user.save();

        console.log(`\n✅  ${user.username} (${user.email}) is now SuperAdmin.\n`);
        process.exit(0);
    } catch (err) {
        console.error('Seed failed:', err.message);
        process.exit(1);
    }
})();
