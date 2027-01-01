import { useState } from 'react';
import Icon from '../common/Icon';
import { getTheme, toggleTheme } from '../../utils/theme';

const today = () =>
  new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

export default function Topbar() {
  const [theme, setTheme] = useState(getTheme);
  const isDark = theme === 'dark';

  return (
    <header className="topbar">
      <span className="topbar-date">{today()}</span>
      <button
        type="button"
        className="theme-btn"
        onClick={() => setTheme(toggleTheme())}
        aria-label={isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
        title={isDark ? 'Chế độ sáng' : 'Chế độ tối'}
      >
        <Icon name={isDark ? 'sun' : 'moon'} size={16} />
      </button>
    </header>
  );
}