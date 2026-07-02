const db = require('../config/db');

/**
 * Log a user action to the audit trail.
 */
const logAuditEvent = async (userId, username, actionType, entityName = null, entityId = null, ipAddress = null) => {
  try {
    await db.query(
      `INSERT INTO audit_trail (user_id, username, action_type, entity_name, entity_id, ip_address) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, username, actionType, entityName, entityId, ipAddress]
    );
  } catch (error) {
    console.error('Failed to log audit event:', error.message);
  }
};

module.exports = { logAuditEvent };
