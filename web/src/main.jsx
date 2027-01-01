import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import ThemeToggle from './components/common/ThemeToggle';
import { applyTheme, getTheme } from './utils/theme';
import './styles/variables.css';
import './styles/index.css';
import './styles/motion.css';
import './styles/report.css';
import './styles/ui.css';
import './styles/fixes.css';

// Áp dụng giao diện trước khi vẽ để không bị chớp màu
applyTheme(getTheme());

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <ThemeToggle />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);