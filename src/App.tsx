import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import DashboardLayout from './pages/DashboardLayout';
import VisitorLayout from './pages/VisitorLayout';
import VisitorDashboard from './pages/VisitorDashboard';
import Settings from './pages/Settings';
import AdminOverview from './pages/AdminOverview';
import AdminUsers from './pages/AdminUsers';
import AdminLabInfo from './pages/AdminLabInfo';
import AdminAddPatient from './pages/AdminAddPatient';
import AdminChoices from './pages/AdminChoices';
import AdminPortalView from './pages/AdminPortalView';
import PublicAgreementPage from './pages/PublicAgreementPage';
import SurrogatePortal from './pages/SurrogatePortal';
import Toasts from './components/Toasts';
import { useStore, type UserRole } from './store/useStore';
import type { ReactNode } from 'react';

const Router: any = typeof window !== 'undefined' && window.location.protocol === 'file:' ? HashRouter : BrowserRouter;

function Protected({ roles, children }: { roles: UserRole[]; children: ReactNode }) {
  const u = useStore(s => s.currentUser());
  if (!u) {
    const isOnlyAdmin = roles.length === 1 && roles[0] === 'admin';
    return <Navigate to={isOnlyAdmin ? "/login/admin" : "/login/visitor"} replace />;
  }
  if (!roles.includes(u.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Router>
      <Toasts />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login/:role" element={<Auth />} />

        {/* Public agreement (no login required) */}
        <Route path="/agreement" element={<PublicAgreementPage />} />

        {/* Surrogate private portal */}
        <Route path="/surrogate-portal" element={<Protected roles={['surrogate-user', 'admin']}><SurrogatePortal /></Protected>} />

        {/* Visitor */}
        <Route path="/visitor" element={<Protected roles={['visitor', 'admin']}><VisitorLayout /></Protected>}>
          <Route index element={<VisitorDashboard />} />
        </Route>

        {/* Admin */}
        <Route path="/admin" element={<Protected roles={['admin']}><DashboardLayout base="/admin" /></Protected>}>
          <Route index element={<AdminOverview />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="add-patient" element={<AdminAddPatient />} />
          <Route path="portal/:category" element={<AdminPortalView />} />
          <Route path="lab-info" element={<AdminLabInfo />} />
          <Route path="choices" element={<AdminChoices />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
