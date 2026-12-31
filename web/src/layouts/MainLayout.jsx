import { Outlet, useLocation } from 'react-router-dom';
import Topbar from '../components/layout/Topbar';

export default function MainLayout() {
  const location = useLocation();

  return (
    <div className="shell">
      <Topbar />
      <main className="page-content">
        {/* Đổi key theo đường dẫn để trang mới hiện lên nhẹ */}
        <div key={location.pathname} className="page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  );
}