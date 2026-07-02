const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { logAuditEvent } = require('../middleware/auditMiddleware');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'iocl_super_secure_secret_token_2026_refinery_ops', {
    expiresIn: '8h'
  });
};

const registerUser = async (req, res, next) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    res.status(400);
    return next(new Error('Please fill in all fields (username, email, password)'));
  }
  try {
    const [settings] = await db.query("SELECT setting_value FROM settings WHERE setting_key = 'allow_user_registration'");
    const isRegistrationAllowed = settings[0]?.setting_value === 'true';
    if (!isRegistrationAllowed) {
      res.status(403);
      return next(new Error('User registration is currently disabled by system administrator'));
    }
    const [existingUsers] = await db.query('SELECT * FROM users WHERE username = ? OR email = ?', [username, email]);
    if (existingUsers.length > 0) {
      res.status(400);
      return next(new Error('Username or email already registered'));
    }
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const [roles] = await db.query("SELECT id FROM roles WHERE name = 'User'");
    const userRoleId = roles[0] ? roles[0].id : 3;
    const [result] = await db.query(
      `INSERT INTO users (username, email, password_hash, role_id, status) VALUES (?, ?, ?, ?, ?)`,
      [username.trim(), email.trim().toLowerCase(), passwordHash, userRoleId, 'Active']
    );
    const userId = result.insertId;
    await logAuditEvent(userId, username, 'register', 'users', userId, req.ip);
    await db.query(`INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)`,
      [userId, `Welcome ${username}! Your account has been registered successfully as a standard user.`, 'success']);
    res.status(201).json({ token: generateToken(userId), user: { id: userId, username, email, role: 'User', status: 'Active' } });
  } catch (error) { next(error); }
};

const loginUser = async (req, res, next) => {
  const { username, password } = req.body;
  if (!username || !password) {
    res.status(400);
    return next(new Error('Please enter username and password'));
  }
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.username, u.email, u.password_hash, u.status, r.name as role 
       FROM users u JOIN roles r ON u.role_id = r.id WHERE u.username = ?`,
      [username.trim()]
    );
    if (rows.length === 0) { res.status(401); return next(new Error('Invalid username or password')); }
    const user = rows[0];
    if (user.status !== 'Active') { res.status(403); return next(new Error('Your account is deactivated. Contact Admin.')); }
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      await logAuditEvent(null, username, 'login_failed', 'users', user.id, req.ip);
      res.status(401);
      return next(new Error('Invalid username or password'));
    }
    await logAuditEvent(user.id, user.username, 'login', 'users', user.id, req.ip);
    res.json({ token: generateToken(user.id), user: { id: user.id, username: user.username, email: user.email, role: user.role, status: user.status } });
  } catch (error) { next(error); }
};

const logoutUser = async (req, res, next) => {
  try {
    if (req.user) await logAuditEvent(req.user.id, req.user.username, 'logout', 'users', req.user.id, req.ip);
    res.json({ message: 'Logged out successfully' });
  } catch (error) { next(error); }
};

const forgotPassword = async (req, res, next) => {
  const { email } = req.body;
  if (!email) { res.status(400); return next(new Error('Please provide email address')); }
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (rows.length === 0) { res.status(404); return next(new Error('No user found with this email address')); }
    const user = rows[0];
    const passwordHash = await bcrypt.hash('reset123', 10);
    await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, user.id]);
    await logAuditEvent(user.id, user.username, 'password_reset', 'users', user.id, req.ip);
    await db.query(`INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)`,
      [user.id, `Password reset was requested. Password is reset to 'reset123'. Please change it immediately from settings.`, 'warning']);
    res.json({ message: "Password has been reset successfully. A temporary password (reset123) has been set. Please login and update your password immediately." });
  } catch (error) { next(error); }
};

module.exports = { registerUser, loginUser, logoutUser, forgotPassword };
