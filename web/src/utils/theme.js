const KEY = 'ps_theme';

// Mặc định là giao diện tối. Nếu người dùng đã chọn sáng thì giữ lựa chọn đó.
export function getTheme() {
  const saved = localStorage.getItem(KEY);
  return saved === 'light' ? 'light' : 'dark';
}

export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  window.dispatchEvent(new Event('themechange'));
}

export function toggleTheme() {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  localStorage.setItem(KEY, next);
  applyTheme(next);
  return next;
}