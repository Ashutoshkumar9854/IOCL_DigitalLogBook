import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Settings as SettingsIcon, Save, Info, ShieldAlert } from 'lucide-react';

const Settings = () => {
  const { user } = useAuth();
  
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [systemName, setSystemName] = useState('');
  const [allowRegistration, setAllowRegistration] = useState('true');
  const [sessionTimeout, setSessionTimeout] = useState('30');
  const [retentionDays, setRetentionDays] = useState('90');

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/settings');
      setSettings(response.data);
      
      response.data.forEach(s => {
        if (s.setting_key === 'system_name') setSystemName(s.setting_value);
        if (s.setting_key === 'allow_user_registration') setAllowRegistration(s.setting_value);
        if (s.setting_key === 'session_timeout_minutes') setSessionTimeout(s.setting_value);
        if (s.setting_key === 'notification_retention_days') setRetentionDays(s.setting_value);
      });
    } catch (err) {
      console.error(err);
      setError('Failed to retrieve system settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveAll = async (e) => {
    e.preventDefault();
    if (user.role !== 'Admin') {
      alert('Only Administrators can edit system settings.');
      return;
    }

    setSubmitting(true);
    try {
      await Promise.all([
        axios.put('/settings/system_name', { value: systemName }),
        axios.put('/settings/allow_user_registration', { value: allowRegistration }),
        axios.put('/settings/session_timeout_minutes', { value: sessionTimeout }),
        axios.put('/settings/notification_retention_days', { value: retentionDays })
      ]);
      alert('All system settings updated successfully.');
      fetchSettings();
    } catch (err) {
      alert('Error updating some settings.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Retrieving system settings...</div>;
  }

  const isAdmin = user.role === 'Admin';

  return (
    <div className="content-body" style={{ maxWidth: '800px' }}>
      <div className="page-header">
        <div>
          <h2 className="page-title">System Settings</h2>
          <p className="page-subtitle">Configure application policies, registration locks, and log retention terms</p>
        </div>
      </div>

      {error && (
        <div style={{ padding: '16px', backgroundColor: '#fee2e2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      <div className="dashboard-card">
        <div className="dashboard-card-title">
          <span><SettingsIcon size={18} style={{ verticalAlign: 'middle', marginRight: '8px' }} />System Configuration Parameters</span>
          {!isAdmin && (
            <span className="badge badge-warning" style={{ fontSize: '11px' }}>
              <ShieldAlert size={12} style={{ marginRight: '4px' }} /> Read-Only Mode
            </span>
          )}
        </div>

        <form onSubmit={handleSaveAll} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="form-group">
            <label className="required">Enterprise System Name</label>
            <input 
              type="text" 
              value={systemName} 
              onChange={(e) => setSystemName(e.target.value)}
              disabled={!isAdmin || submitting}
            />
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
              Changes the main title displayed on login portals and headers.
            </p>
          </div>

          <div className="form-group">
            <label>Permit Self-Registration</label>
            <select 
              value={allowRegistration} 
              onChange={(e) => setAllowRegistration(e.target.value)}
              disabled={!isAdmin || submitting}
            >
              <option value="true">Enabled (Allows operators to create accounts)</option>
              <option value="false">Disabled (Only Admins can register accounts)</option>
            </select>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
              Locks/unlocks the sign-up page for external users.
            </p>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="required">Session Timeout (Minutes)</label>
              <input 
                type="number" 
                value={sessionTimeout}
                onChange={(e) => setSessionTimeout(e.target.value)}
                disabled={!isAdmin || submitting}
                min="5"
                max="120"
              />
            </div>

            <div className="form-group">
              <label className="required">Notification Retention (Days)</label>
              <input 
                type="number" 
                value={retentionDays}
                onChange={(e) => setRetentionDays(e.target.value)}
                disabled={!isAdmin || submitting}
                min="30"
                max="365"
              />
            </div>
          </div>

          {isAdmin && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '10px' }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Save size={16} /> {submitting ? 'Saving Configuration...' : 'Save Configuration'}
              </button>
            </div>
          )}
        </form>
      </div>

      <div className="dashboard-card" style={{ marginTop: '24px', backgroundColor: 'var(--primary-light)', borderColor: 'var(--primary-color)' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
          <Info size={20} style={{ color: 'var(--primary-color)', flexShrink: 0, marginTop: '2px' }} />
          <div>
            <h4 style={{ color: 'var(--text-color)', fontSize: '14px', fontWeight: 600 }}>Security Compliance Notice</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '4px', lineHeight: 1.5 }}>
              All updates to these properties are audited, registering the administrator's IP address, timestamp, and target values. Changes take immediate effect for all active web client instances.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
