const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { logAuditEvent } = require('../middleware/auditMiddleware');

const getProfile = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.username, u.email, u.status, r.name as role, u.created_at 
       FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?`, [req.user.id]);
    if (rows.length === 0) { res.status(404); return next(new Error('User not found')); }
    res.json(rows[0]);
  } catch (error) { next(error); }
};

const updateProfile = async (req, res, next) => {
  const { email, password, currentPassword } = req.body;
  try {
    const userId = req.user.id;
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [userId]);
    const user = rows[0];
    let updatedEmail = user.email;
    if (email && email.trim().toLowerCase() !== user.email) {
      const [emailCheck] = await db.query('SELECT * FROM users WHERE email = ? AND id != ?', [email.trim().toLowerCase(), userId]);
      if (emailCheck.length > 0) { res.status(400); return next(new Error('Email is already registered by another user')); }
      updatedEmail = email.trim().toLowerCase();
    }
    let updatedPasswordHash = user.password_hash;
    if (password) {
      if (!currentPassword) { res.status(400); return next(new Error('Current password is required to set a new password')); }
      const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
      if (!isMatch) { res.status(400); return next(new Error('Incorrect current password')); }
      const salt = await bcrypt.genSalt(10);
      updatedPasswordHash = await bcrypt.hash(password, salt);
    }
    await db.query('UPDATE users SET email = ?, password_hash = ? WHERE id = ?', [updatedEmail, updatedPasswordHash, userId]);
    await logAuditEvent(userId, req.user.username, 'update_profile', 'users', userId, req.ip);
    await db.query(`INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)`,
      [userId, 'Your profile details have been updated successfully.', 'success']);
    res.json({ message: 'Profile updated successfully' });
  } catch (error) { next(error); }
};

const getAllUsers = async (req, res, next) => {
  try {
    const [users] = await db.query(
      `SELECT u.id, u.username, u.email, u.status, r.name as role, u.created_at, u.updated_at 
       FROM users u JOIN roles r ON u.role_id = r.id ORDER BY u.id ASC`);
    res.json(users);
  } catch (error) { next(error); }
};

const updateUserByAdmin = async (req, res, next) => {
  const targetUserId = req.params.id;
  const { roleName, status } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [targetUserId]);
    if (rows.length === 0) { res.status(404); return next(new Error('Target user not found')); }
    const user = rows[0];
    if (user.username === 'admin' && status === 'Inactive') { res.status(400); return next(new Error('The system admin account cannot be deactivated')); }
    let updatedRoleId = user.role_id;
    if (roleName) {
      const [roleRows] = await db.query('SELECT id FROM roles WHERE name = ?', [roleName]);
      if (roleRows.length === 0) { res.status(400); return next(new Error('Invalid role name provided')); }
      if (user.username === 'admin' && roleName !== 'Admin') { res.status(400); return next(new Error('The role of default system admin cannot be changed')); }
      updatedRoleId = roleRows[0].id;
    }
    const updatedStatus = status || user.status;
    await db.query('UPDATE users SET role_id = ?, status = ? WHERE id = ?', [updatedRoleId, updatedStatus, targetUserId]);
    await logAuditEvent(req.user.id, req.user.username, 'update_user_admin', 'users', targetUserId, req.ip);
    await db.query(`INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)`,
      [targetUserId, `Your user settings were updated by Admin. Status: ${updatedStatus}${roleName ? `, Role: ${roleName}` : ''}.`, 'info']);
    res.json({ message: 'User settings updated successfully' });
  } catch (error) { next(error); }
};

module.exports = { getProfile, updateProfile, getAllUsers, updateUserByAdmin };
