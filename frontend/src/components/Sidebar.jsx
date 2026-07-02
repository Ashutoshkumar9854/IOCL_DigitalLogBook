import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  FileText, 
  PlusCircle, 
  Users, 
  BarChart3, 
  Bell, 
  Settings, 
  User, 
  LogOut,
  ShieldAlert
} from 'lucide-react';

const Sidebar = ({ isOpen, isCollapsed, toggleOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  const menuItems = [
    { text: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['Admin', 'Manager', 'User'] },
    { text: 'Operational Logs', path: '/logs', icon: FileText, roles: ['Admin', 'Manager', 'User'] },
    { text: 'Add Log Entry', path: '/logs/add', icon: PlusCircle, roles: ['Admin', 'Manager', 'User'] },
    { text: 'Reports & Analytics', path: '/reports', icon: BarChart3, roles: ['Admin', 'Manager', 'User'] },
    { text: 'Notifications', path: '/notifications', icon: Bell, roles: ['Admin', 'Manager', 'User'] },
    { text: 'User Management', path: '/users', icon: Users, roles: ['Admin'] },
    { text: 'Audit Trail', path: '/audit', icon: ShieldAlert, roles: ['Admin'] },
    { text: 'System Settings', path: '/settings', icon: Settings, roles: ['Admin'] },
    { text: 'Profile Settings', path: '/profile', icon: User, roles: ['Admin', 'Manager', 'User'] },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(user.role));

  const handleNavigation = (path) => {
    navigate(path);
    if (window.innerWidth <= 768) {
      toggleOpen();
    }
  };

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to log out of the IOCL Logbook System?')) {
      await logout();
      navigate('/login');
    }
  };

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-brand">
        <div className="brand-logo">IO</div>
        {!isCollapsed && <span className="brand-text">IOCL Logbook</span>}
      </div>

      <nav className="sidebar-menu">
        {filteredItems.map((item, idx) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <div 
              key={idx} 
              className={`menu-item ${isActive ? 'active' : ''}`}
              onClick={() => handleNavigation(item.path)}
              title={item.text}
            >
              <Icon size={20} />
              <span className="menu-item-text">{item.text}</span>
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div 
          className="menu-item" 
          onClick={handleLogout}
          style={{ color: '#ef4444' }}
          title="Sign Out"
        >
          <LogOut size={20} />
          <span className="menu-item-text">Sign Out</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
