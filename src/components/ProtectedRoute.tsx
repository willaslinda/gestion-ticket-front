import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Layout } from '../components/Layout';

interface ProtectedRouteProps {
  allowedRoles?: string[];
  children?: React.ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role || '')) {
    // Rediriger vers le tableau de bord approprié selon le rôle
    if (user?.role === 'admin') {
      return <Navigate to="/dashboard-admin" replace />;
    } else if (user?.role === 'agent') {
      return <Navigate to="/dashboard-agent" replace />;
    } else {
      return <Navigate to="/dashboard-client" replace />;
    }
  }

  return (
    <Layout>
      {children || <Outlet />}
    </Layout>
  );
}

// Route publique (login, register)
export function PublicRoute() {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated) {
    // Rediriger vers le tableau de bord approprié selon le rôle
    if (user?.role === 'admin') {
      return <Navigate to="/dashboard-admin" replace />;
    } else if (user?.role === 'agent') {
      return <Navigate to="/dashboard-agent" replace />;
    } else {
      return <Navigate to="/dashboard-client" replace />;
    }
  }

  return <Outlet />;
}