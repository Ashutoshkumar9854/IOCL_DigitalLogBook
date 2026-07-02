const db = require('../config/db');
const { logAuditEvent } = require('../middleware/auditMiddleware');

const getDashboardStats = async (req, res, next) => {
  try {
    const [statusCounts] = await db.query(`SELECT COUNT(*) as total, SUM(CASE WHEN status='Pending' THEN 1 ELSE 0 END) as pending, SUM(CASE WHEN status='Approved' THEN 1 ELSE 0 END) as approved, SUM(CASE WHEN status='Rejected' THEN 1 ELSE 0 END) as rejected FROM log_entries`);
    const [overdueCounts] = await db.query(`SELECT COUNT(*) as overdue FROM log_entries WHERE status = 'Pending' AND log_date < CURRENT_DATE()`);
    const [priorityDistribution] = await db.query(`SELECT priority, COUNT(*) as count FROM log_entries GROUP BY priority`);
    const [departmentDistribution] = await db.query(`SELECT department, COUNT(*) as count FROM log_entries GROUP BY department`);
    const [activityTrends] = await db.query(`SELECT log_date, COUNT(*) as count FROM log_entries WHERE log_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 14 DAY) GROUP BY log_date ORDER BY log_date ASC`);
    const [recentPending] = await db.query(`SELECT l.id, l.log_date, l.log_time, l.department, l.equipment_name, l.priority, u.username as creator_name FROM log_entries l JOIN users u ON l.created_by = u.id WHERE l.status = 'Pending' ORDER BY l.log_date DESC, l.log_time DESC LIMIT 5`);
    res.json({
      summary: { total: statusCounts[0]?.total || 0, pending: statusCounts[0]?.pending || 0, approved: statusCounts[0]?.approved || 0, rejected: statusCounts[0]?.rejected || 0, overdue: overdueCounts[0]?.overdue || 0 },
      priority: priorityDistribution,
      departments: departmentDistribution,
      trends: activityTrends,
      recentPending
    });
  } catch (error) { next(error); }
};

const queryExportData = async (req, res, next) => {
  try {
    let query = `SELECT l.id as log_id, l.log_date, l.log_time, l.department, l.location, l.equipment_name, l.activity_type, l.remarks, l.status, l.priority, u.username as created_by, a.username as approved_by FROM log_entries l JOIN users u ON l.created_by = u.id LEFT JOIN users a ON l.approved_by = a.id WHERE 1=1`;
    const params = [];
    if (req.query.status) { query += ` AND l.status = ?`; params.push(req.query.status); }
    if (req.query.department) { query += ` AND l.department = ?`; params.push(req.query.department); }
    if (req.query.startDate) { query += ` AND l.log_date >= ?`; params.push(req.query.startDate); }
    if (req.query.endDate) { query += ` AND l.log_date <= ?`; params.push(req.query.endDate); }
    query += ` ORDER BY l.log_date DESC, l.log_time DESC`;
    const [rows] = await db.query(query, params);
    await logAuditEvent(req.user.id, req.user.username, 'export', 'log_entries', null, req.ip);
    res.json(rows);
  } catch (error) { next(error); }
};

module.exports = { getDashboardStats, queryExportData };
