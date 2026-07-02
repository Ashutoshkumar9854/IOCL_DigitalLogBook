import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  FileText, Clock, CheckCircle, XCircle, AlertTriangle, ArrowRight, TrendingUp, Building
} from 'lucide-react';
import { 
  ResponsiveContainer, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Cell 
} from 'recharts';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchStats = async () => {
    try {
      const response = await axios.get('/reports/dashboard');
      setStats(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err.message);
      setError('Could not connect to database to fetch stats.');
      setLoading(false);
    }
  };

  useEffect(() => { fetchStats(); }, []);

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading operational metrics...</div>;
  }

  if (error) {
    return (
      <div style={{ padding: '24px' }}>
        <div style={{ padding: '16px', backgroundColor: '#fee2e2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px' }}>{error}</div>
      </div>
    );
  }

  const { summary, priority, departments, trends, recentPending } = stats;
  const COLORS = ['#0033A0', '#FF6600', '#059669', '#e11d48', '#ea580c'];

  return (
    <div className="content-body">
      <div className="page-header">
        <div>
          <h2 className="page-title">Refinery Operations Dashboard</h2>
          <p className="page-subtitle">Welcome back, {user?.username} ({user?.role})</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/logs/add')}>+ New Log Entry</button>
      </div>

      <div className="dashboard-grid">
        <div className="kpi-card" onClick={() => navigate('/logs')} style={{ cursor: 'pointer' }}>
          <div className="kpi-info">
            <span className="kpi-title">Total Logs</span>
            <span className="kpi-value">{summary.total}</span>
          </div>
          <div className="kpi-icon-wrapper"><FileText size={24} /></div>
        </div>
        <div className="kpi-card pending" onClick={() => navigate('/logs?status=Pending')} style={{ cursor: 'pointer' }}>
          <div className="kpi-info">
            <span className="kpi-title">Pending</span>
            <span className="kpi-value">{summary.pending}</span>
          </div>
          <div className="kpi-icon-wrapper"><Clock size={24} /></div>
        </div>
        <div className="kpi-card approved" onClick={() => navigate('/logs?status=Approved')} style={{ cursor: 'pointer' }}>
          <div className="kpi-info">
            <span className="kpi-title">Approved</span>
            <span className="kpi-value">{summary.approved}</span>
          </div>
          <div className="kpi-icon-wrapper"><CheckCircle size={24} /></div>
        </div>
        <div className="kpi-card rejected" onClick={() => navigate('/logs?status=Rejected')} style={{ cursor: 'pointer' }}>
          <div className="kpi-info">
            <span className="kpi-title">Rejected</span>
            <span className="kpi-value">{summary.rejected}</span>
          </div>
          <div className="kpi-icon-wrapper"><XCircle size={24} /></div>
        </div>
        <div className="kpi-card overdue" onClick={() => navigate('/logs?status=Pending')} style={{ cursor: 'pointer' }}>
          <div className="kpi-info">
            <span className="kpi-title">Overdue Pending</span>
            <span className="kpi-value">{summary.overdue}</span>
          </div>
          <div className="kpi-icon-wrapper"><AlertTriangle size={24} /></div>
        </div>
      </div>

      <div className="dashboard-sections">
        <div className="dashboard-card">
          <div className="dashboard-card-title">
            <span><TrendingUp size={18} style={{ verticalAlign: 'middle', marginRight: '8px' }} />14-Day Activity Trends</span>
          </div>
          <div className="chart-container">
            {trends.length === 0 ? (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No recent activity logs recorded</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trends} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis dataKey="log_date" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--surface-color)', borderColor: 'var(--border-color)' }} labelStyle={{ color: 'var(--text-color)' }} />
                  <Line type="monotone" dataKey="count" stroke="var(--primary-color)" strokeWidth={3} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="dashboard-card">
          <div className="dashboard-card-title">
            <span><Building size={18} style={{ verticalAlign: 'middle', marginRight: '8px' }} />Department Logs</span>
          </div>
          <div className="chart-container">
            {departments.length === 0 ? (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No records found</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departments} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis dataKey="department" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--surface-color)', borderColor: 'var(--border-color)' }} />
                  <Bar dataKey="count" fill="var(--secondary-color)">
                    {departments.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="dashboard-card">
        <div className="dashboard-card-title">
          <span>Pending Operational Approvals</span>
          <button className="btn btn-secondary" onClick={() => navigate('/logs?status=Pending')} style={{ padding: '6px 12px', fontSize: '12px' }}>View All Pending</button>
        </div>
        <div className="table-wrapper" style={{ margin: 0, border: 'none', boxShadow: 'none' }}>
          {recentPending.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>No log entries are currently pending approval.</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Log ID</th><th>Date & Time</th><th>Department</th><th>Equipment Name</th><th>Priority</th><th>Created By</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentPending.map((log) => (
                  <tr key={log.id}>
                    <td>#{log.id}</td>
                    <td>{log.log_date} {log.log_time}</td>
                    <td>{log.department}</td>
                    <td>{log.equipment_name}</td>
                    <td><span className={`badge badge-${log.priority.toLowerCase()}`}>{log.priority}</span></td>
                    <td>{log.creator_name}</td>
                    <td>
                      <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '12px' }} onClick={() => navigate('/logs')}>
                        Review <ArrowRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
