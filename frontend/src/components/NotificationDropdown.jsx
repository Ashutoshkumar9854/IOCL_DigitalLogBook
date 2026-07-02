import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Check, CircleAlert, CheckCircle, Info } from 'lucide-react';

const NotificationDropdown = ({ isOpen, onClose, setUnreadCount }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/notifications');
      setNotifications(response.data);
      const unread = response.data.filter(n => !n.is_read).length;
      setUnreadCount(unread);
    } catch (err) {
      console.error('Failed to load notifications:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isOpen]);

  const handleMarkRead = async (e, id) => {
    e.stopPropagation();
    try {
      await axios.put(`/notifications/${id}/read`);
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, is_read: 1 } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark read:', err.message);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await axios.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all read:', err.message);
    }
  };

  const handleViewAll = () => {
    onClose();
    navigate('/notifications');
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle size={16} style={{ color: '#22c55e' }} />;
      case 'alert':
      case 'warning':
        return <CircleAlert size={16} style={{ color: '#ea580c' }} />;
      default:
        return <Info size={16} style={{ color: '#3b82f6' }} />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="dropdown-menu" ref={dropdownRef} style={{ width: '320px', right: '10px' }}>
      <div className="dropdown-header">
        <span>Notifications</span>
        {notifications.some(n => !n.is_read) && (
          <button 
            onClick={handleMarkAllRead} 
            style={{ background: 'none', border: 'none', color: '#0033A0', cursor: 'pointer', fontSize: '11px', fontWeight: 600 }}
          >
            Mark all read
          </button>
        )}
      </div>

      <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
        {loading ? (
          <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
            Loading...
          </div>
        ) : notifications.length === 0 ? (
          <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
            No notifications.
          </div>
        ) : (
          notifications.map((item) => (
            <div 
              key={item.id} 
              className="dropdown-item" 
              style={{ 
                opacity: item.is_read ? 0.7 : 1, 
                backgroundColor: item.is_read ? 'transparent' : 'var(--primary-light)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                padding: '12px'
              }}
            >
              <div style={{ display: 'flex', gap: '10px', flex: 1 }}>
                <span style={{ marginTop: '2px' }}>{getIcon(item.type)}</span>
                <div>
                  <p style={{ fontSize: '13px', color: 'var(--text-color)', lineHeight: 1.4 }}>{item.message}</p>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                    {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
              {!item.is_read && (
                <button 
                  onClick={(e) => handleMarkRead(e, item.id)}
                  title="Mark as read"
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px' }}
                >
                  <Check size={14} />
                </button>
              )}
            </div>
          ))
        )}
      </div>

      <div className="dropdown-footer" onClick={handleViewAll}>
        View All Notifications
      </div>
    </div>
  );
};

export default NotificationDropdown;
