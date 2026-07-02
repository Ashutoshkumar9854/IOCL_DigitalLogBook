const db = require('../config/db');
const { logAuditEvent } = require('../middleware/auditMiddleware');

const getSettings = async (req, res, next) => {
  try {
    const [settings] = await db.query('SELECT * FROM settings');
    res.json(settings);
  } catch (error) { next(error); }
};

const updateSetting = async (req, res, next) => {
  const settingKey = req.params.key;
  const { value } = req.body;
  if (value === undefined) { res.status(400); return next(new Error('Setting value is required')); }
  try {
    const [rows] = await db.query('SELECT * FROM settings WHERE setting_key = ?', [settingKey]);
    if (rows.length === 0) { res.status(404); return next(new Error('Setting not found')); }
    await db.query('UPDATE settings SET setting_value = ? WHERE setting_key = ?', [value.toString(), settingKey]);
    await logAuditEvent(req.user.id, req.user.username, 'settings', 'settings', rows[0].id, req.ip);
    res.json({ message: `Setting '${settingKey}' updated to '${value}' successfully.` });
  } catch (error) { next(error); }
};

module.exports = { getSettings, updateSetting };
