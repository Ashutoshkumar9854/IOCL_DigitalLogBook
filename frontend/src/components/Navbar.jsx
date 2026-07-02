import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Menu, Sun, Moon, Bell } from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';
import axios from 'axios';

const Navbar = ({ onToggleSidebar, onToggleMobileSidebar }) => {
  const { user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  useEffect(() => {
    if (user) {
      const getUnread = async () => {
        try {
          const response = await axios.get('/notifications');
          const count = response.data.filter(n => !n.is_read).length;
          setUnreadCount(count);
        } catch (err) {
          console.warn('Silent unread notify check failed:', err.message);
        }
      };

      getUnread();
      const interval = setInterval(getUnread, 60000);
      return () => clearInterval(interval);
    }
  }, [user]);

  if (!user) return null;

  const getInitials = (name) => {
    return name ? name.substring(0, 2).toUpperCase() : 'U';
  };

  return (
    <header className="navbar">
      <div className="nav-left">
        <button className="menu-toggle" onClick={() => {
          if (window.innerWidth <= 768) {
            onToggleMobileSidebar();
          } else {
            onToggleSidebar();
          }
        }}>
          <Menu size={20} />
        </button>
        <span style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text-color)' }}>
          IndianOil Operations Portal
        </span>
      </div>

      <div className="nav-right">
        <button 
          className="nav-action-btn" 
          onClick={toggleTheme}
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <div style={{ position: 'relative' }}>
          <button 
            className="nav-action-btn" 
            onClick={() => setIsNotifOpen(prev => !prev)}
            title="Notifications"
          >
            <Bell size={20} />
            {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
          </button>
          <NotificationDropdown 
            isOpen={isNotifOpen} 
            onClose={() => setIsNotifOpen(false)} 
            setUnreadCount={setUnreadCount} 
          />
        </div>

        <div className="user-profile-menu">
          <div className="avatar">
            {getInitials(user.username)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-color)' }}>
              {user.username}
            </span>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
              {user.role}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
