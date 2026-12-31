import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import Icon from '../common/Icon';
import { useAuth } from '../../context/AuthContext';
import { APP_NAME, NAV_ITEMS, ROLE_LABELS } from '../../utils/constants';
import { getTheme, toggleTheme } from '../../utils/theme';

const ICON_BY_PATH = {
  '/': 'home',
  '/properties': 'building',
  '/customers': 'user',
  '/viewings': 'calendar',
  '/pipeline': 'funnel',
  '/feedback': 'message',
  '/reports': 'chart',
  '/users': 'team',
  '/android': 'download',
};

const initials = (name = '') => {
  const parts = name.trim().split(/\s+/);
  return (parts[parts.length - 1] || '?').charAt(0).toUpperCase();
};

export default function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(getTheme);
  const isDark = theme === 'dark';
  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="site-header">
      <div className="site-bar">
        <div className="brand-lockup">
          <span className="brand-mark" aria-hidden="true">T</span>
          <span className="brand-name">{APP_NAME}</span>
        </div>
        <div className="bar-right">
          <button
            type="button"
            className="theme-btn"
            onClick={() => setTheme(toggleTheme())}
            aria-label={isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
            title={isDark ? 'Chế độ sáng' : 'Chế độ tối'}
          >
            <Icon name={isDark ? 'sun' : 'moon'} size={18} />
          </button>
          <div className="user-chip">
            <span className="avatar">{initials(user.name)}</span>
            <span className="user-meta">
              <strong>{user.name}</strong>
              <span>{ROLE_LABELS[user.role]}</span>
            </span>
          </div>
          <button type="button" className="btn btn-ghost small-btn" onClick={handleLogout}>
            Đăng xuất
          </button>
        </div>
      </div>
      <nav className="site-tabs" aria-label="Menu chính">
        {items.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'} className="site-tab">
            <Icon name={ICON_BY_PATH[item.to]} size={17} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </header>
  );
}