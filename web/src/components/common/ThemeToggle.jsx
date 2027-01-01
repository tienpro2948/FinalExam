import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Icon from './Icon';
import { getTheme, toggleTheme } from '../../utils/theme';

const AUTH_PATHS = ['/login', '/register'];

// Nút đổi giao diện nổi, chỉ hiện ở trang đăng nhập và đăng ký
export default function ThemeToggle() {
  const { pathname } = useLocation();
  const [theme, setTheme] = useState(getTheme);
  if (!AUTH_PATHS.includes(pathname)) return null;

  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      className="theme-fab"
      onClick={() => setTheme(toggleTheme())}
      aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
    >
      <Icon name={isDark ? 'sun' : 'moon'} size={15} />
      <span>{isDark ? 'Sáng' : 'Tối'}</span>
    </button>
  );
}