const mongoose = require('mongoose');
const { Schema } = mongoose;

const auditLogSchema = new Schema({
    // What happened
    action: {
        type: String,
        enum: ['PROMOTED', 'DEMOTED', 'MANAGE_ROLES_GRANTED', 'MANAGE_ROLES_REVOKED'],
        required: true,
    },
    // Who made the change
    performedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    // Who was affected
    targetUser: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    // Human-readable summary, e.g. "AdminX promoted UserY to Admin"
    details: {
        type: String,
    },
    // IP of the request (for security records)
    ipAddress: {
        type: String,
    },
}, { timestamps: true });   // createdAt / updatedAt added automatically

auditLogSchema.index({ createdAt: -1 });            // fast reverse-chron queries
auditLogSchema.index({ performedBy: 1 });
auditLogSchema.index({ targetUser: 1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
module.exports = AuditLog;
