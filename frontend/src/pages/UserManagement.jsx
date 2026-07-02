import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Users, Shield, CheckCircle, XCircle, Edit, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';

const UserManagement = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [roleName, setRoleName] = useState('');
  const [status, setStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get('/users');
      setUsers(response.data);
    } catch (err) {
      setError('Failed to fetch user list. Admin authorization required.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleOpenEdit = (user) => {
    if (user.id === currentUser.id) {
      alert('To change your own details, please use the Profile Settings page.');
      return;
    }
    setSelectedUser(user);
    setRoleName(user.role);
    setStatus(user.status);
    setIsModalOpen(true);
  };

  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.put(`/users/${selectedUser.id}`, { roleName, status });
      setUsers(prev => prev.map(u => u.id === selectedUser.id ? { ...u, role: roleName, status } : u));
      alert('User settings updated successfully');
      setSelectedUser(null);
      setIsModalOpen(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user settings');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (user) => {
    if (user.id === currentUser.id) { alert('You cannot deactivate your own account.'); return; }
    const newStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    if (window.confirm(`Are you sure you want to ${newStatus === 'Active' ? 'activate' : 'deactivate'} user "${user.username}"?`)) {
      try {
        await axios.put(`/users/${user.id}`, { status: newStatus });
        setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: newStatus } : u));
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to toggle status');
      }
    }
  };

  if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading user accounts...</div>;

  return (
    <div className="content-body">
      <div className="page-header">
        <div>
          <h2 className="page-title">User Account Control</h2>
          <p className="page-subtitle">Manage operator profiles, role credentials, and portal registration status</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchUsers}><RefreshCw size={16} /> Refresh</button>
      </div>

      {error && <div style={{ padding: '16px', backgroundColor: '#fee2e2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px', marginBottom: '20px' }}>{error}</div>}

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr><th>ID</th><th>Username</th><th>Email</th><th>Role</th><th>Account Status</th><th>Registered At</th><th style={{ textAlign: 'right' }}>Actions</th></tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isSelf = u.id === currentUser.id;
              return (
                <tr key={u.id} style={{ opacity: u.status === 'Inactive' ? 0.6 : 1 }}>
                  <td>#{u.id}</td>
                  <td style={{ fontWeight: 600 }}>{u.username} {isSelf && <span style={{ fontSize: '10px', color: 'var(--primary-color)', marginLeft: '4px' }}>(You)</span>}</td>
                  <td>{u.email}</td>
                  <td><span className="badge" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)' }}><Shield size={12} style={{ marginRight: '4px' }} />{u.role}</span></td>
                  <td>
                    <span onClick={() => !isSelf && handleToggleStatus(u)} className={`badge badge-${u.status === 'Active' ? 'approved' : 'rejected'}`} style={{ cursor: isSelf ? 'default' : 'pointer' }}>
                      {u.status === 'Active' ? <CheckCircle size={12} style={{ marginRight: '4px' }} /> : <XCircle size={12} style={{ marginRight: '4px' }} />}{u.status}
                    </span>
                  </td>
                  <td style={{ fontSize: '13px' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td style={{ textAlign: 'right' }}>
                    {!isSelf && <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleOpenEdit(u)}><Edit size={14} /> Edit Role</button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => { setSelectedUser(null); setIsModalOpen(false); }} title={`Edit Settings - ${selectedUser?.username}`}
        footer={
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', width: '100%' }}>
            <button className="btn btn-secondary" onClick={() => { setSelectedUser(null); setIsModalOpen(false); }} disabled={submitting}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmitEdit} disabled={submitting}>Save Settings</button>
          </div>
        }
      >
        {selectedUser && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group"><label>Username</label><input type="text" value={selectedUser.username} disabled /></div>
            <div className="form-group">
              <label>Corporate Role</label>
              <select value={roleName} onChange={(e) => setRoleName(e.target.value)} disabled={submitting}>
                <option value="User">User (Create & View logs)</option>
                <option value="Manager">Manager (Review, Approve & Export logs)</option>
                <option value="Admin">Admin (Full Control)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Account Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} disabled={submitting}>
                <option value="Active">Active (Permit Portal Access)</option>
                <option value="Inactive">Inactive (Block/Deactivate Access)</option>
              </select>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default UserManagement;
