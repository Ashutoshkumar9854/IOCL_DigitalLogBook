import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Check, CheckCircle, CircleAlert, Info, Inbox } from 'lucide-react';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/notifications');
      setNotifications(response.data);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve notification updates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await axios.put(`/notifications/${id}/read`);
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, is_read: 1 } : n)
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await axios.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
    } catch (err) {
      console.error(err);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle size={20} style={{ color: '#22c55e' }} />;
      case 'alert':
      case 'warning':
        return <CircleAlert size={20} style={{ color: '#ea580c' }} />;
      default:
        return <Info size={20} style={{ color: '#3b82f6' }} />;
    }
  };

  return (
    <div className="content-body" style={{ maxWidth: '800px' }}>
      <div className="page-header">
        <div>
          <h2 className="page-title">Operational Notifications</h2>
          <p className="page-subtitle">Alerts, due dates, log approvals, and system notifications</p>
        </div>
        {notifications.some(n => !n.is_read) && (
          <button className="btn btn-secondary" onClick={handleMarkAllRead}>
            <Check size={16} /> Mark all read
          </button>
        )}
      </div>

      {error && (
        <div style={{ padding: '16px', backgroundColor: '#fee2e2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Retrieving notifications...</div>
      ) : notifications.length === 0 ? (
        <div style={{ border: '2px dashed var(--border-color)', borderRadius: 'var(--border-radius)', padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <Inbox size={48} style={{ margin: '0 auto 16px', color: 'var(--text-muted)' }} />
          <h3>All caught up!</h3>
          <p style={{ marginTop: '6px', fontSize: '14px' }}>You have no operational notifications or alerts.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {notifications.map((item) => (
            <div 
              key={item.id} 
              className="audit-item" 
              style={{ 
                borderLeft: `4px solid ${item.is_read ? 'var(--border-color)' : 'var(--primary-color)'}`,
                backgroundColor: item.is_read ? 'var(--surface-color)' : 'var(--primary-light)',
                opacity: item.is_read ? 0.8 : 1
              }}
            >
              <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', flex: 1 }}>
                <span style={{ marginTop: '2px' }}>{getIcon(item.type)}</span>
                <div className="audit-meta">
                  <span className="audit-title" style={{ color: 'var(--text-color)', lineHeight: 1.4 }}>
                    {item.message}
                  </span>
                  <span className="audit-sub">
                    {new Date(item.created_at).toLocaleString()}
                  </span>
                </div>
              </div>
              
              {!item.is_read && (
                <button 
                  className="btn btn-secondary" 
                  style={{ padding: '6px 12px', fontSize: '12px' }}
                  onClick={() => handleMarkRead(item.id)}
                >
                  <Check size={14} style={{ marginRight: '4px' }} /> Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
