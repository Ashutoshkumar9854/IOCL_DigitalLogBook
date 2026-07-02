import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, KeyRound, Lock } from 'lucide-react';

const Profile = () => {
  const { user, updateSelfProfile } = useAuth();
  
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    if (password && password !== confirmPassword) {
      setError('New passwords do not match.');
      setSubmitting(false);
      return;
    }

    if (password && password.length < 6) {
      setError('New password must be at least 6 characters long.');
      setSubmitting(false);
      return;
    }

    if (password && !currentPassword) {
      setError('Please provide your current password to authorize this password change.');
      setSubmitting(false);
      return;
    }

    const result = await updateSelfProfile(email, password, currentPassword);
    setSubmitting(false);

    if (result.success) {
      setSuccess('Your profile settings have been updated successfully.');
      setPassword('');
      setConfirmPassword('');
      setCurrentPassword('');
    } else {
      setError(result.message);
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'Admin':
        return <span className="badge" style={{ backgroundColor: '#ffe4e6', color: '#e11d48' }}>System Administrator</span>;
      case 'Manager':
        return <span className="badge" style={{ backgroundColor: '#ffedd5', color: '#ea580c' }}>Refinery Operations Manager</span>;
      default:
        return <span className="badge" style={{ backgroundColor: '#ecfdf5', color: '#059669' }}>Standard Operations Operator</span>;
    }
  };

  return (
    <div className="content-body" style={{ maxWidth: '800px' }}>
      <div className="page-header">
        <div>
          <h2 className="page-title">Profile Settings</h2>
          <p className="page-subtitle">Manage your personal operator identity and secure password configurations</p>
        </div>
      </div>

      {success && (
        <div style={{ padding: '16px', backgroundColor: '#dcfce7', border: '1px solid #bbf7d0', color: '#15803d', borderRadius: '8px', marginBottom: '20px' }}>
          {success}
        </div>
      )}

      {error && (
        <div style={{ padding: '16px', backgroundColor: '#fee2e2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
        <div className="dashboard-card" style={{ flexDirection: 'row', alignItems: 'center', gap: '20px' }}>
          <div className="avatar" style={{ width: '64px', height: '64px', fontSize: '24px', borderRadius: '50%' }}>
            {user?.username.substring(0, 2).toUpperCase()}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{user?.username}</h3>
            <div>{getRoleBadge(user?.role)}</div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Registered Corporate Identity</span>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="dashboard-card-title">
            <span><Lock size={18} style={{ verticalAlign: 'middle', marginRight: '8px' }} />Update Profile Details</span>
          </div>

          <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group">
              <label>Username (Identity)</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input type="text" value={user?.username} disabled style={{ paddingLeft: '38px', backgroundColor: 'var(--bg-color)', cursor: 'not-allowed' }} />
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Username cannot be modified. Contact IT support for credentials modifications.
              </p>
            </div>

            <div className="form-group">
              <label className="required">Corporate Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '38px' }}
                  required
                  disabled={submitting}
                />
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', margin: '10px 0', padding: '10px 0' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-color)', marginBottom: '12px' }}>
                <KeyRound size={16} style={{ verticalAlign: 'middle', marginRight: '8px' }} />Change Security Password
              </h4>

              <div className="form-grid">
                <div className="form-group">
                  <label>New Password</label>
                  <input 
                    type="password" 
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={submitting}
                  />
                </div>

                <div className="form-group">
                  <label>Confirm New Password</label>
                  <input 
                    type="password" 
                    placeholder="Repeat new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={submitting}
                  />
                </div>
              </div>

              {password && (
                <div className="form-group" style={{ marginTop: '12px' }}>
                  <label className="required">Current Password (Validation)</label>
                  <input 
                    type="password" 
                    placeholder="Provide current password to apply changes"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    disabled={submitting}
                    required
                  />
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
