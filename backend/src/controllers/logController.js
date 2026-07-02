const db = require('../config/db');
const { logAuditEvent } = require('../middleware/auditMiddleware');

const createLog = async (req, res, next) => {
  const { log_date, log_time, department, location, equipment_name, activity_type, remarks, priority } = req.body;
  if (!log_date || !log_time || !department || !location || !equipment_name || !activity_type) {
    res.status(400);
    return next(new Error('Please fill in all mandatory fields'));
  }
  try {
    const created_by = req.user.id;
    const priorityVal = priority || 'Medium';
    const [result] = await db.query(
      `INSERT INTO log_entries (log_date, log_time, department, location, equipment_name, activity_type, remarks, status, priority, created_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?)`,
      [log_date, log_time, department.trim(), location.trim(), equipment_name.trim(), activity_type.trim(), remarks ? remarks.trim() : null, priorityVal, created_by]
    );
    const logId = result.insertId;
    await logAuditEvent(created_by, req.user.username, 'create', 'log_entries', logId, req.ip);
    const [managers] = await db.query(`SELECT u.id FROM users u JOIN roles r ON u.role_id = r.id WHERE r.name IN ('Manager', 'Admin')`);
    for (const mgr of managers) {
      await db.query(`INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)`,
        [mgr.id, `New log entry #${logId} created by ${req.user.username} is pending approval.`, 'alert']);
    }
    res.status(201).json({ message: 'Log entry created successfully and is pending review.', logId });
  } catch (error) { next(error); }
};

const getLogs = async (req, res, next) => {
  try {
    let query = `SELECT l.*, u.username as creator_name, a.username as approver_name
      FROM log_entries l JOIN users u ON l.created_by = u.id LEFT JOIN users a ON l.approved_by = a.id WHERE 1=1`;
    const params = [];
    if (req.query.status) { query += ` AND l.status = ?`; params.push(req.query.status); }
    if (req.query.priority) { query += ` AND l.priority = ?`; params.push(req.query.priority); }
    if (req.query.department) { query += ` AND l.department = ?`; params.push(req.query.department); }
    if (req.query.startDate) { query += ` AND l.log_date >= ?`; params.push(req.query.startDate); }
    if (req.query.endDate) { query += ` AND l.log_date <= ?`; params.push(req.query.endDate); }
    if (req.query.search) {
      const searchVal = `%${req.query.search.trim()}%`;
      query += ` AND (l.equipment_name LIKE ? OR l.activity_type LIKE ? OR l.location LIKE ? OR l.remarks LIKE ? OR u.username LIKE ?)`;
      params.push(searchVal, searchVal, searchVal, searchVal, searchVal);
    }
    query += ` ORDER BY l.log_date DESC, l.log_time DESC`;
    const [logs] = await db.query(query, params);
    res.json(logs);
  } catch (error) { next(error); }
};

const getLogById = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT l.*, u.username as creator_name, a.username as approver_name
       FROM log_entries l JOIN users u ON l.created_by = u.id LEFT JOIN users a ON l.approved_by = a.id WHERE l.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) { res.status(404); return next(new Error('Log entry not found')); }
    res.json(rows[0]);
  } catch (error) { next(error); }
};

const updateLog = async (req, res, next) => {
  const logId = req.params.id;
  const { log_date, log_time, department, location, equipment_name, activity_type, remarks, priority, status } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM log_entries WHERE id = ?', [logId]);
    if (rows.length === 0) { res.status(404); return next(new Error('Log entry not found')); }
    const existingLog = rows[0];
    if (req.user.role === 'User') {
      if (existingLog.created_by !== req.user.id) { res.status(403); return next(new Error('You can only update log entries created by yourself')); }
      if (existingLog.status !== 'Pending') { res.status(403); return next(new Error('Cannot update log entries that have already been reviewed')); }
    }
    let updatedStatus = existingLog.status;
    let approved_by = existingLog.approved_by;
    if ((req.user.role === 'Admin' || req.user.role === 'Manager') && status) {
      updatedStatus = status;
      approved_by = status !== 'Pending' ? req.user.id : null;
    }
    await db.query(
      `UPDATE log_entries SET log_date=?, log_time=?, department=?, location=?, equipment_name=?, activity_type=?, remarks=?, priority=?, status=?, approved_by=? WHERE id=?`,
      [log_date || existingLog.log_date, log_time || existingLog.log_time, department || existingLog.department, location || existingLog.location,
       equipment_name || existingLog.equipment_name, activity_type || existingLog.activity_type, remarks !== undefined ? remarks : existingLog.remarks,
       priority || existingLog.priority, updatedStatus, approved_by, logId]
    );
    await logAuditEvent(req.user.id, req.user.username, 'update', 'log_entries', logId, req.ip);
    if (updatedStatus !== existingLog.status) {
      await db.query(`INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)`,
        [existingLog.created_by, `Your log entry #${logId} (${existingLog.equipment_name}) was ${updatedStatus} by ${req.user.username}.`,
         updatedStatus === 'Approved' ? 'success' : 'warning']);
    }
    res.json({ message: 'Log entry updated successfully' });
  } catch (error) { next(error); }
};

const deleteLog = async (req, res, next) => {
  const logId = req.params.id;
  try {
    const [rows] = await db.query('SELECT * FROM log_entries WHERE id = ?', [logId]);
    if (rows.length === 0) { res.status(404); return next(new Error('Log entry not found')); }
    const log = rows[0];
    if (req.user.role === 'User') {
      if (log.created_by !== req.user.id) { res.status(403); return next(new Error('You can only delete log entries created by yourself')); }
      if (log.status !== 'Pending') { res.status(403); return next(new Error('Cannot delete log entries that have already been reviewed')); }
    }
    await db.query('DELETE FROM log_entries WHERE id = ?', [logId]);
    await logAuditEvent(req.user.id, req.user.username, 'delete', 'log_entries', logId, req.ip);
    res.json({ message: 'Log entry deleted successfully' });
  } catch (error) { next(error); }
};

const updateLogStatus = async (req, res, next) => {
  const logId = req.params.id;
  const { status } = req.body;
  if (!['Approved', 'Rejected', 'Pending'].includes(status)) { res.status(400); return next(new Error('Invalid status option')); }
  try {
    const [rows] = await db.query('SELECT * FROM log_entries WHERE id = ?', [logId]);
    if (rows.length === 0) { res.status(404); return next(new Error('Log entry not found')); }
    const log = rows[0];
    const approved_by = status === 'Pending' ? null : req.user.id;
    await db.query('UPDATE log_entries SET status = ?, approved_by = ? WHERE id = ?', [status, approved_by, logId]);
    await logAuditEvent(req.user.id, req.user.username, `approve_${status.toLowerCase()}`, 'log_entries', logId, req.ip);
    await db.query(`INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)`,
      [log.created_by, `Your log entry #${logId} (${log.equipment_name}) has been ${status} by ${req.user.username}.`,
       status === 'Approved' ? 'success' : 'warning']);
    res.json({ message: `Log entry status updated to ${status} successfully` });
  } catch (error) { next(error); }
};

module.exports = { createLog, getLogs, getLogById, updateLog, deleteLog, updateLogStatus };
