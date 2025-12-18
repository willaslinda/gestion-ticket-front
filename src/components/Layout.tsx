import { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Ticket,
  Users,
  Settings,
  LogOut,
  FolderKanban,
  Clock,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { NotificationDropdown } from './NotificationDropdown';
import { UserAvatar } from './UserAvatar';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

  const navigation = [
    {
      id: 'dashboard',
      label: 'Tableau de bord',
      icon: LayoutDashboard,
      path: `/dashboard-${user.role}`,
      roles: ['client', 'agent', 'admin'],
    },
    {
      id: 'tickets',
      label: 'Tickets',
      icon: Ticket,
      path: '/tickets',
      roles: ['client', 'agent', 'admin'],
    },
    { id: 'users', label: 'Utilisateurs', icon: Users, path: '/users', roles: ['admin'] },
    {
      id: 'categories',
      label: 'Catégories',
      icon: FolderKanban,
      path: '/categories',
      roles: ['admin'],
    },
    { id: 'sla', label: 'SLA', icon: Clock, path: '/sla', roles: ['admin'] },
  ];

  const filteredNavigation = navigation.filter((item) => item.roles.includes(user.role));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayName = user.name || (user as any).nom || '';
  return (
    <div className="min-h-screen">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -280 }}
        animate={{ x: 0 }}
        className="fixed left-0 top-0 h-full w-64 bg-white flex flex-col shadow-xl z-20"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="p-6 border-b border-white/30"
        >
          <h1 className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            FlowDesk<span className="text-blue-600">+</span>
          </h1>
        </motion.div>

        <nav className="flex-1 p-4 space-y-1">
          {filteredNavigation.map((item, index) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 + 0.3 }}
                whileHover={{ scale: 1.02, x: 4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  isActive
                    ? ' bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/30'
                    : 'text-slate-700 hover:bg-slate-100 hover:shadow-md'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </motion.button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/30 space-y-1">
          {/* <motion.button
            whileHover={{ scale: 1.02, x: 4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
              location.pathname === '/profile'
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30'
                : 'text-slate-700 hover:bg-slate-100 hover:shadow-md'
            }`}
          >
            <User className="h-5 w-5" />
            <span>Profil</span>
          </motion.button> */}
          <motion.button
            whileHover={{ scale: 1.02, x: 4 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-700 hover:bg-red-50/70 hover:text-red-600 transition-all duration-300 hover:shadow-md"
          >
            <LogOut className="h-5 w-5" />
            <span>Déconnexion</span>
          </motion.button>
        </div>
      </motion.aside>

      {/* Main content */}
      <div className="ml-64">
        {/* Topbar */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="sticky top-0 z-10 glass backdrop-blur-xl border-b border-white/30"
        >
          <div className="flex items-center justify-between px-8 py-4">
            <div className="flex-1">{/* Espace pour titre de page ou breadcrumb */}</div>

            <div className="flex items-center gap-4">
              <NotificationDropdown
                onNotificationClick={(ticketId) => navigate(`/tickets/${ticketId}`)}
                onIconClick={() => navigate('/notifications')}
              />

              <motion.div
                whileHover={{ scale: 1.02 }}
                className="flex items-center gap-3 pl-4 border-l border-slate-200"
              >
                <UserAvatar user={user} size="sm" />
                <button
                  onClick={() => navigate('/profile')}
                  className="cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <div>
                    <p className="text-slate-900">{displayName}</p>
                    <p className="text-slate-500 capitalize">{user.role}</p>
                  </div>
                </button>
              </motion.div>
            </div>
          </div>
        </motion.header>

        {/* Page content */}
        <main className="p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
