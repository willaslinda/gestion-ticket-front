import { createBrowserRouter } from 'react-router-dom';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { DashboardAdmin } from '../pages/DashboardAdmin';
import { DashboardAgent } from '../pages/DashboardAgent';
import { DashboardClient } from '../pages/DashboardClient';
import { TicketsListPage } from '../pages/TicketsListPage';
import { CreateTicketPage } from '../pages/CreateTicketPage';
import { TicketDetailPage } from '../pages/TicketDetailPage';
import { ProfilePage } from '../pages/ProfilePage';
import { UsersManagementPage } from '../pages/UsersManagementPage';
import { CategoriesManagementPage } from '../pages/CategoriesManagementPage';
import { SLAManagementPage } from '../pages/SLAManagementPage';
import { NotificationsPage } from '../pages/NotificationsPage';
import { ProtectedRoute, PublicRoute } from '../components/ProtectedRoute';
import { ForgotPassword } from '../pages/ForgotPassword';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicRoute />,
    children: [
      {
        path: '/',
        element: <LoginPage />,
      },
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/register',
        element: <RegisterPage />,
      },
      {
        path: '/forgot-password',
        element: <ForgotPassword />,
      },
    ],
  },
  {
    path: '/notifications',
    element: <ProtectedRoute />,
    children: [
      {
        path: '',
        element: <NotificationsPage />,
      },
    ],
  },
  {
    path: '/dashboard-admin',
    element: <ProtectedRoute allowedRoles={['admin']} />,
    children: [
      {
        path: '',
        element: <DashboardAdmin />,
      },
    ],
  },
  {
    path: '/dashboard-agent',
    element: <ProtectedRoute allowedRoles={['agent']} />,
    children: [
      {
        path: '',
        element: <DashboardAgent />,
      },
    ],
  },
  {
    path: '/dashboard-client',
    element: <ProtectedRoute allowedRoles={['client']} />,
    children: [
      {
        path: '',
        element: <DashboardClient />,
      },
    ],
  },
  {
    path: '/tickets',
    element: <ProtectedRoute />,
    children: [
      {
        path: '',
        element: <TicketsListPage />,
      },
      {
        path: 'create',
        element: <CreateTicketPage />,
      },
      {
        path: ':id',
        element: <TicketDetailPage />,
      },
    ],
  },
  {
    path: '/profile',
    element: <ProtectedRoute />,
    children: [
      {
        path: '',
        element: <ProfilePage />,
      },
    ],
  },
  {
    path: '/users',
    element: <ProtectedRoute allowedRoles={['admin']} />,
    children: [
      {
        path: '',
        element: <UsersManagementPage />,
      },
    ],
  },
  {
    path: '/categories',
    element: <ProtectedRoute allowedRoles={['admin']} />,
    children: [
      {
        path: '',
        element: <CategoriesManagementPage />,
      },
    ],
  },
  {
    path: '/sla',
    element: <ProtectedRoute allowedRoles={['admin']} />,
    children: [
      {
        path: '',
        element: <SLAManagementPage />,
      },
    ],
  },
]);
