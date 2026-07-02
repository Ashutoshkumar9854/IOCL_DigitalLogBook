import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldAlert, Search, RefreshCw, Key, FilePlus, RefreshCcw, Trash2, CheckCircle2, Sliders } from 'lucide-react';

const AuditTrail = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [actionType, setActionType] = useState('');

  const fetchAuditLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search) params.search = search;
      if (actionType) params.action_type = actionType;

      const response = await axios.get('/audit', { params });
      setLogs(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch system audit logs. Administrator credentials required.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchAuditLogs();
  };

  const handleReset = () => {
    setSearch('');
    setActionType('');
    setTimeout(fetchAuditLogs, 100);
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'login':
      case 'logout':
        return <Key size={16} style={{ color: '#3b82f6' }} />;
      case 'login_failed':
        return <Key size={16} style={{ color: '#ef4444' }} />;
      case 'create':
        return <FilePlus size={16} style={{ color: '#22c55e' }} />;
      case 'update':
      case 'update_profile':
      case 'update_user_admin':
        return <RefreshCcw size={16} style={{ color: '#eab308' }} />;
      case 'delete':
        return <Trash2 size={16} style={{ color: '#ef4444' }} />;
      case 'approve_approved':
        return <CheckCircle2 size={16} style={{ color: '#22c55e' }} />;
      case 'settings':
        return <Sliders size={16} style={{ color: '#6366f1' }} />;
      default:
        return <ShieldAlert size={16} style={{ color: 'var(--text-muted)' }} />;
    }
  };

  return (
    <div className="content-body">
      <div className="page-header">
        <div>
          <h2 className="page-title">Security & System Audit Trail</h2>
          <p className="page-subtitle">Immutable records of login attempts, logs changes, parameter modifications, and exports</p>
        </div>
      </div>

      <form onSubmit={handleSearchSubmit} className="filter-bar">
        <div className="filters-group" style={{ flex: 1 }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search by operator, entity name..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="filter-input"
              style={{ paddingLeft: '32px', maxWidth: 'none', width: '100%' }}
            />
          </div>

          <select value={actionType} onChange={(e) => setActionType(e.target.value)} className="filter-input">
            <option value="">All Action Types</option>
            <option value="login">Login Success</option>
            <option value="login_failed">Login Failed</option>
            <option value="logout">Logout</option>
            <option value="create">Create Log</option>
            <option value="update">Update Log</option>
            <option value="delete">Delete Log</option>
            <option value="approve_approved">Log Approved</option>
            <option value="approve_rejected">Log Rejected</option>
            <option value="export">Data Export</option>
            <option value="settings">Settings Edit</option>
          </select>
        </div>

        <div className="btn-group">
          <button type="submit" className="btn btn-secondary" style={{ padding: '8px 16px' }}>
            Search
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleReset} style={{ padding: '8px' }} title="Reset Filters">
            <RefreshCw size={16} />
          </button>
        </div>
      </form>

      {error && (
        <div style={{ padding: '16px', backgroundColor: '#fee2e2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      <div className="audit-list">
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Retrieving system events log...</div>
        ) : logs.length === 0 ? (
          <div style={{ border: '2px dashed var(--border-color)', borderRadius: 'var(--border-radius)', padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <ShieldAlert size={48} style={{ margin: '0 auto 16px', color: 'var(--text-muted)' }} />
            <h3>No audit records match filters</h3>
          </div>
        ) : (
          logs.map((item) => (
            <div key={item.id} className="audit-item">
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                <span style={{ backgroundColor: 'var(--bg-color)', padding: '8px', borderRadius: '8px', display: 'flex', alignItems: 'center', justify: 'center' }}>
                  {getActionIcon(item.action_type)}
                </span>
                
                <div className="audit-meta">
                  <span className="audit-title" style={{ fontSize: '14px', fontWeight: 600 }}>
                    User <span style={{ color: 'var(--primary-color)' }}>{item.username || 'Unauthenticated'}</span> performed <span style={{ textTransform: 'uppercase', fontSize: '12px', fontWeight: 700 }}>{item.action_type}</span>
                  </span>
                  <span className="audit-sub">
                    {item.entity_name ? `Target: Table [${item.entity_name}]` : 'System Action'} {item.entity_id ? `(ID: #${item.entity_id})` : ''}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                <span className="audit-badge">
                  IP: {item.ip_address || 'Local Host'}
                </span>
                <span className="audit-sub" style={{ fontSize: '11px' }}>
                  {new Date(item.created_at).toLocaleString()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AuditTrail;
