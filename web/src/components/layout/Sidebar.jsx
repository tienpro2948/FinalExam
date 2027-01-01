import { NavLink, useNavigate } from 'react-router-dom';
import Icon from '../common/Icon';
import { useAuth } from '../../context/AuthContext';
import { APP_NAME, NAV_ITEMS, ROLE_LABELS } from '../../utils/constants';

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

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-mark" aria-hidden="true">T</span>
        <div>
          <div className="brand-name">{APP_NAME}</div>
          <div className="brand-sub">Terminal bất động sản</div>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="Menu chính">
        {items.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'}>
            <Icon name={ICON_BY_PATH[item.to]} size={16} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-foot">
        <div className="user-chip">
          <span className="avatar">{initials(user.name)}</span>
          <span className="user-meta">
            <strong>{user.name}</strong>
            <span>{ROLE_LABELS[user.role]}</span>
          </span>
        </div>
        <button type="button" className="btn btn-outline small-btn btn-block" onClick={handleLogout}>
          Đăng xuất
        </button>
      </div>
    </aside>
  );
}