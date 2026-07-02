import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Search, Filter, RefreshCw, Trash2, Edit, Check, X, Eye,
  FileText, Calendar, Layers, MapPin, MessageSquare, Wrench,
  User as UserIcon, ShieldCheck
} from 'lucide-react';
import Modal from '../components/Modal';

const LogList = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [priority, setPriority] = useState('');
  const [department, setDepartment] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search) params.search = search;
      if (status) params.status = status;
      if (priority) params.priority = priority;
      if (department) params.department = department;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const response = await axios.get('/logs', { params });
      setLogs(response.data);
    } catch (err) {
      setError('Could not retrieve logs from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLogs(); }, [status]);

  const handleDeleteLog = async (e, id, equipmentName) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete log entry for ${equipmentName}?`)) {
      try {
        await axios.delete(`/logs/${id}`);
        setLogs(prev => prev.filter(log => log.id !== id));
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete log entry.');
      }
    }
  };

  const handleStatusUpdate = async (e, id, newStatus) => {
    e.stopPropagation();
    try {
      await axios.put(`/logs/${id}/status`, { status: newStatus });
      setLogs(prev => prev.map(log => log.id === id ? { ...log, status: newStatus, approver_name: user.username } : log));
      if (selectedLog && selectedLog.id === id) {
        setSelectedLog(prev => ({ ...prev, status: newStatus, approver_name: user.username }));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update log status.');
    }
  };

  return (
    <div className="content-body">
      <div className="page-header">
        <div>
          <h2 className="page-title">Operational Logbook</h2>
          <p className="page-subtitle">Track, filter, and review refinery operations logs</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/logs/add')}>+ Add Log Entry</button>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); fetchLogs(); }} className="filter-bar">
        <div className="filters-group">
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input type="text" placeholder="Search equipment, tag..." value={search} onChange={(e) => setSearch(e.target.value)} className="filter-input" style={{ paddingLeft: '32px', maxWidth: 'none', width: '100%' }} />
          </div>
          <select value={department} onChange={(e) => setDepartment(e.target.value)} className="filter-input">
            <option value="">All Departments</option>
            <option value="Production">Production</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Electrical">Electrical</option>
            <option value="Instrumentation">Instrumentation</option>
            <option value="Safety">Safety</option>
            <option value="Quality Control">Quality Control</option>
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="filter-input">
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
          <select value={priority} onChange={(e) => setPriority(e.target.value)} className="filter-input">
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="filter-input" style={{ fontSize: '11px', padding: '6px' }} />
            <span style={{ color: 'var(--text-muted)' }}>to</span>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="filter-input" style={{ fontSize: '11px', padding: '6px' }} />
          </div>
        </div>
        <div className="btn-group">
          <button type="submit" className="btn btn-secondary" style={{ padding: '8px 16px' }}><Filter size={16} /> Filter</button>
          <button type="button" className="btn btn-secondary" onClick={() => { setSearch(''); setStatus(''); setPriority(''); setDepartment(''); setStartDate(''); setEndDate(''); navigate('/logs'); setTimeout(fetchLogs, 100); }} style={{ padding: '8px' }}><RefreshCw size={16} /></button>
        </div>
      </form>

      {error && <div style={{ padding: '16px', backgroundColor: '#fee2e2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px', marginBottom: '20px' }}>{error}</div>}

      <div className="table-wrapper">
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Retrieving logs...</div>
        ) : logs.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No logs matched the selected filters.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Log ID</th><th>Date & Time</th><th>Department</th><th>Equipment</th><th>Activity Type</th><th>Priority</th><th>Status</th><th>Logged By</th><th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => {
                const canEdit = user.role !== 'User' || log.status === 'Pending';
                const isCreator = log.created_by === user.id;
                return (
                  <tr key={log.id} onClick={() => { setSelectedLog(log); setIsModalOpen(true); }} style={{ cursor: 'pointer' }}>
                    <td>#{log.id}</td>
                    <td style={{ fontSize: '13px' }}>{log.log_date} <span style={{ color: 'var(--text-muted)' }}>{log.log_time}</span></td>
                    <td>{log.department}</td>
                    <td style={{ fontWeight: 600 }}>{log.equipment_name}</td>
                    <td>{log.activity_type}</td>
                    <td><span className={`badge badge-${log.priority.toLowerCase()}`}>{log.priority}</span></td>
                    <td><span className={`badge badge-${log.status.toLowerCase()}`}>{log.status}</span></td>
                    <td>{log.creator_name}</td>
                    <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px' }} onClick={() => { setSelectedLog(log); setIsModalOpen(true); }} title="View"><Eye size={14} /></button>
                        {canEdit && (isCreator || user.role !== 'User') && (
                          <button className="btn btn-secondary" style={{ padding: '6px' }} onClick={() => navigate(`/logs/edit/${log.id}`)}><Edit size={14} /></button>
                        )}
                        {user.role !== 'User' && log.status === 'Pending' && (
                          <>
                            <button className="btn btn-secondary" style={{ padding: '6px', color: '#15803d' }} onClick={(e) => handleStatusUpdate(e, log.id, 'Approved')}><Check size={14} /></button>
                            <button className="btn btn-secondary" style={{ padding: '6px', color: '#b91c1c' }} onClick={(e) => handleStatusUpdate(e, log.id, 'Rejected')}><X size={14} /></button>
                          </>
                        )}
                        {(user.role === 'Admin' || (log.status === 'Pending' && isCreator)) && (
                          <button className="btn btn-secondary" style={{ padding: '6px', color: '#b91c1c' }} onClick={(e) => handleDeleteLog(e, log.id, log.equipment_name)}><Trash2 size={14} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => { setSelectedLog(null); setIsModalOpen(false); }} title={`Log Entry Details - #${selectedLog?.id}`}
        footer={
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', width: '100%' }}>
            {user.role !== 'User' && selectedLog?.status === 'Pending' && (
              <>
                <button className="btn btn-primary" onClick={(e) => handleStatusUpdate(e, selectedLog.id, 'Approved')} style={{ backgroundColor: '#22c55e' }}><Check size={16} /> Approve</button>
                <button className="btn btn-danger" onClick={(e) => handleStatusUpdate(e, selectedLog.id, 'Rejected')}><X size={16} /> Reject</button>
              </>
            )}
            <button className="btn btn-secondary" onClick={() => { setSelectedLog(null); setIsModalOpen(false); }}>Close</button>
          </div>
        }
      >
        {selectedLog && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {[
                { icon: <Calendar size={18} style={{ color: 'var(--text-muted)' }} />, label: 'Date & Time', value: `${selectedLog.log_date} ${selectedLog.log_time}` },
                { icon: <Layers size={18} style={{ color: 'var(--text-muted)' }} />, label: 'Department', value: selectedLog.department },
                { icon: <MapPin size={18} style={{ color: 'var(--text-muted)' }} />, label: 'Location', value: selectedLog.location },
                { icon: <Wrench size={18} style={{ color: 'var(--text-muted)' }} />, label: 'Equipment', value: selectedLog.equipment_name },
                { icon: <FileText size={18} style={{ color: 'var(--text-muted)' }} />, label: 'Activity Type', value: selectedLog.activity_type },
              ].map((row, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {row.icon}
                  <div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{row.label}</div>
                    <div style={{ fontSize: '14px', fontWeight: 500 }}>{row.value}</div>
                  </div>
                </div>
              ))}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ShieldCheck size={18} style={{ color: 'var(--text-muted)' }} />
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Workflow Status</div>
                  <div>
                    <span className={`badge badge-${selectedLog.status.toLowerCase()}`} style={{ marginRight: '6px' }}>{selectedLog.status}</span>
                    <span className={`badge badge-${selectedLog.priority.toLowerCase()}`}>{selectedLog.priority}</span>
                  </div>
                </div>
              </div>
            </div>
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <MessageSquare size={18} style={{ color: 'var(--text-muted)', marginTop: '4px' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Remarks & Observations</div>
                  <p style={{ fontSize: '13px', color: 'var(--text-color)', whiteSpace: 'pre-wrap', marginTop: '4px', lineHeight: 1.5, backgroundColor: 'var(--bg-color)', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    {selectedLog.remarks || 'No remarks provided.'}
                  </p>
                </div>
              </div>
            </div>
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <UserIcon size={18} style={{ color: 'var(--text-muted)' }} />
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Logged By</div>
                  <div style={{ fontSize: '13px' }}>{selectedLog.creator_name}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <UserIcon size={18} style={{ color: 'var(--text-muted)' }} />
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Reviewed By</div>
                  <div style={{ fontSize: '13px' }}>{selectedLog.approver_name || 'Pending Review'}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default LogList;
