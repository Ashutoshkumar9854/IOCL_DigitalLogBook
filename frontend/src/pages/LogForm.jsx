import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Save, X, ArrowLeft, Loader2 } from 'lucide-react';

const LogForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [logDate, setLogDate] = useState('');
  const [logTime, setLogTime] = useState('');
  const [department, setDepartment] = useState('');
  const [location, setLocation] = useState('');
  const [equipmentName, setEquipmentName] = useState('');
  const [activityType, setActivityType] = useState('');
  const [remarks, setRemarks] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('Pending');
  const [errors, setErrors] = useState({});

  const getLocalDateTime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return { date: `${year}-${month}-${day}`, time: `${hours}:${minutes}` };
  };

  useEffect(() => {
    if (id) {
      setLoading(true);
      axios.get(`/logs/${id}`)
        .then(res => {
          const log = res.data;
          if (user.role === 'User' && log.created_by !== user.id) {
            setFetchError('You are not authorized to edit this log entry.');
            setLoading(false);
            return;
          }
          if (user.role === 'User' && log.status !== 'Pending') {
            setFetchError('Reviewed log entries cannot be modified by standard users.');
            setLoading(false);
            return;
          }
          setLogDate(log.log_date);
          setLogTime(log.log_time.substring(0, 5));
          setDepartment(log.department);
          setLocation(log.location);
          setEquipmentName(log.equipment_name);
          setActivityType(log.activity_type);
          setRemarks(log.remarks || '');
          setPriority(log.priority);
          setStatus(log.status);
          setLoading(false);
        })
        .catch(err => {
          setFetchError('Failed to retrieve log entry details.');
          setLoading(false);
        });
    } else {
      const local = getLocalDateTime();
      setLogDate(local.date);
      setLogTime(local.time);
    }
  }, [id, user]);

  const validateForm = () => {
    const newErrors = {};
    if (!logDate) newErrors.logDate = 'Log date is required';
    if (!logTime) newErrors.logTime = 'Log time is required';
    if (!department) newErrors.department = 'Department selection is required';
    if (!location.trim()) newErrors.location = 'Refinery location/unit is required';
    if (!equipmentName.trim()) newErrors.equipmentName = 'Equipment name/tag is required';
    if (!activityType.trim()) newErrors.activityType = 'Activity description type is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSubmitting(true);
    const logData = { log_date: logDate, log_time: logTime, department, location, equipment_name: equipmentName, activity_type: activityType, remarks, priority, status };
    try {
      if (id) {
        await axios.put(`/logs/${id}`, logData);
        alert('Log entry updated successfully');
      } else {
        await axios.post('/logs', logData);
        alert('Log entry created and sent for approval');
      }
      navigate('/logs');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save log entry');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Retrieving log metadata...</div>;
  if (fetchError) return (
    <div style={{ padding: '24px' }}>
      <div style={{ padding: '16px', backgroundColor: '#fee2e2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px', marginBottom: '16px' }}>{fetchError}</div>
      <Link to="/logs" className="btn btn-secondary"><ArrowLeft size={16} /> Back to Logs</Link>
    </div>
  );

  return (
    <div className="content-body">
      <div className="page-header">
        <div>
          <h2 className="page-title">{id ? `Edit Log Entry #${id}` : 'Create Log Entry'}</h2>
          <p className="page-subtitle">{id ? 'Update refinery operations log data' : 'Record new operational events, incidents, or maintenance records'}</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/logs')}><ArrowLeft size={16} /> Cancel</button>
      </div>

      <div className="dashboard-card" style={{ maxWidth: '900px', margin: '0 auto' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="form-grid">
            <div className="form-group">
              <label className="required">Log Date</label>
              <input type="date" value={logDate} onChange={(e) => setLogDate(e.target.value)} disabled={submitting} />
              {errors.logDate && <span className="error-text">{errors.logDate}</span>}
            </div>
            <div className="form-group">
              <label className="required">Log Time</label>
              <input type="time" value={logTime} onChange={(e) => setLogTime(e.target.value)} disabled={submitting} />
              {errors.logTime && <span className="error-text">{errors.logTime}</span>}
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="required">Department</label>
              <select value={department} onChange={(e) => setDepartment(e.target.value)} disabled={submitting}>
                <option value="">Select Department</option>
                <option value="Production">Production</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Electrical">Electrical</option>
                <option value="Instrumentation">Instrumentation</option>
                <option value="Safety">Safety</option>
                <option value="Quality Control">Quality Control</option>
              </select>
              {errors.department && <span className="error-text">{errors.department}</span>}
            </div>
            <div className="form-group">
              <label className="required">Refinery Unit / Location</label>
              <input type="text" placeholder="e.g. AVU-I, DHDS Area, Tank Farm" value={location} onChange={(e) => setLocation(e.target.value)} disabled={submitting} />
              {errors.location && <span className="error-text">{errors.location}</span>}
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="required">Equipment Tag / Name</label>
              <input type="text" placeholder="e.g. 101-J Pump, V-203 Column" value={equipmentName} onChange={(e) => setEquipmentName(e.target.value)} disabled={submitting} />
              {errors.equipmentName && <span className="error-text">{errors.equipmentName}</span>}
            </div>
            <div className="form-group">
              <label className="required">Activity / Event Type</label>
              <input type="text" placeholder="e.g. Shift Handover, Breakdown, Routine Checklist" value={activityType} onChange={(e) => setActivityType(e.target.value)} disabled={submitting} />
              {errors.activityType && <span className="error-text">{errors.activityType}</span>}
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Log Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)} disabled={submitting}>
                <option value="Low">Low (Routine info / observations)</option>
                <option value="Medium">Medium (Maintenance / operation adjustment)</option>
                <option value="High">High (Incidents / equipment breakdown / safety alert)</option>
              </select>
            </div>
            {user.role !== 'User' && id && (
              <div className="form-group">
                <label>Review Workflow Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} disabled={submitting} style={{ fontWeight: 600 }}>
                  <option value="Pending">Pending Approval</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            )}
          </div>

          <div className="form-group full-width">
            <label>Remarks, Observations & Technical Details</label>
            <textarea placeholder="Provide a detailed log description, key operations data, values, parameter adjustments made, or checklist confirmations." value={remarks} onChange={(e) => setRemarks(e.target.value)} disabled={submitting} />
          </div>

          <div className="btn-group" style={{ justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/logs')} disabled={submitting}><X size={16} /> Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}><Save size={16} /> {submitting ? 'Saving...' : 'Save Log Entry'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LogForm;
