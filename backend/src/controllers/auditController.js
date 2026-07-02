const db = require('../config/db');

const getAuditLogs = async (req, res, next) => {
  try {
    let query = 'SELECT * FROM audit_trail WHERE 1=1';
    const params = [];
    if (req.query.action_type) { query += ' AND action_type = ?'; params.push(req.query.action_type); }
    if (req.query.search) {
      const searchVal = `%${req.query.search.trim()}%`;
      query += ' AND (username LIKE ? OR entity_name LIKE ? OR action_type LIKE ? OR ip_address LIKE ?)';
      params.push(searchVal, searchVal, searchVal, searchVal);
    }
    query += ' ORDER BY created_at DESC LIMIT 200';
    const [logs] = await db.query(query, params);
    res.json(logs);
  } catch (error) { next(error); }
};

module.exports = { getAuditLogs };
