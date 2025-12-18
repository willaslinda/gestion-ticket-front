import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import { motion } from 'motion/react';
import { Users, Ticket, AlertCircle, CheckCircle } from 'lucide-react';
import { Card } from '../components/ui/card';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ticketService } from '../services/ticketService';
import { userService } from '../services/userService';
import { slaService } from '../services/slaService';
import { categoryService } from '../services/categoryService';
import { Ticket as TicketType, SLA as SLAType, User as UserType, Category } from '../types';
import { toast } from 'sonner';

type DashboardStats = {
  totalTickets: number;
  totalUsers: number;
  resolved: number;
  slaViolated: number;
  categories: number;
};

const normalizeUser = (raw: any): UserType => ({
  id: Number(raw.id),
  email: raw.email ?? '',
  nom: raw.nom ?? raw.name ?? '',
  role: raw.role ?? 'client',
  avatar: raw.avatar ?? undefined,
  date_creation: raw.date_creation ?? raw.createdAt ?? new Date().toISOString(),
  name: raw.name ?? raw.nom ?? '',
});

export function DashboardAdmin() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [users, setUsers] = useState<UserType[]>([]);
  const [slas, setSlas] = useState<SLAType[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [ticketsRes, usersRes, slaRes, categoryRes] = await Promise.all([
          ticketService.getAllTickets(),
          userService.getAllUsers(),
          slaService.getAllSLAs(),
          categoryService.getAllCategories(),
        ]);
        if (!mounted) return;
        setTickets(ticketsRes ?? []);
        setUsers(Array.isArray(usersRes) ? usersRes.map(normalizeUser) : []);
        setSlas(slaRes ?? []);
        setCategories(categoryRes ?? []);
      } catch (err: any) {
        console.error('Erreur chargement dashboard admin', err);
        if (mounted) {
          const message = err?.message || 'Impossible de charger les statistiques';
          setError(message);
          toast.error(message);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadData();
    return () => {
      mounted = false;
    };
  }, []);

  const stats = useMemo<DashboardStats>(() => {
    const totalTickets = tickets.length;
    const resolved = tickets.filter((t) => t.status === 'resolu').length;
    const slaViolated = tickets.filter((t) => {
      if (!t.slaDeadline) return false;
      return new Date(t.slaDeadline) < new Date() && t.status !== 'resolu';
    }).length;
    return {
      totalTickets,
      totalUsers: users.length,
      resolved,
      slaViolated,
      categories: categories.length,
    };
  }, [tickets, users, categories]);

  const agents = useMemo(() => users.filter((u) => u.role === 'agent'), [users]);
  const clients = useMemo(() => users.filter((u) => u.role === 'client'), [users]);

  // Données pour le graphique par agent
  const ticketsByAgent = useMemo(() => {
    if (!agents.length) return [];
    return agents.map((agent) => {
      const agentId = String(agent.id);
      const rawName = (agent as any).nom ?? agent.name ?? '';
      const firstName = rawName.split(' ')[0] || 'Agent';
      const agentTickets = tickets.filter((t) => t.assignedTo === agentId);
      return {
        name: firstName,
        tickets: agentTickets.length,
        resolved: agentTickets.filter((t) => t.status === 'resolu').length,
      };
    });
  }, [agents, tickets]);

  const ticketsByStatus = useMemo(() => {
    const statusConfig = [
      { key: 'nouveau', label: 'Nouveau', color: '#2563eb' },
      { key: 'en_cours', label: 'En cours', color: '#eab308' },
      { key: 'en_attente', label: 'En attente', color: '#6b7280' },
      { key: 'resolu', label: 'Résolu', color: '#22c55e' },
      { key: 'ferme', label: 'Fermé', color: '#1f2937' },
    ] as const;
    return statusConfig.map((config) => ({
      name: config.label,
      value: tickets.filter((t) => t.status === config.key).length,
      color: config.color,
    }));
  }, [tickets]);

  const slaCompliance = useMemo(() => {
    if (!stats.totalTickets) return '0.0';
    return (((stats.totalTickets - stats.slaViolated) / stats.totalTickets) * 100).toFixed(1);
  }, [stats]);

  if (!user) {
    return null;
  }

  const displayName = user.name || (user as any).nom || '';

  if (loading) {
    return (
      <div className="p-8">
        <Card className="p-6">
          <p className="text-slate-600">Chargement des statistiques...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700">{error}</div>
      )}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-gray-900 mb-2">Tableau de bord Administrateur</h2>
        <p className="text-slate-600">Vue d'ensemble et statistiques globales</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          whileHover={{ y: -4, scale: 1.02 }}
        >
          <Card
            className="p-6 cursor-pointer glass-card shadow-lg hover:shadow-xl transition-all duration-300 border-blue-200/30"
            onClick={() => navigate('/tickets')}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 mb-1">Total tickets</p>
                <p className="text-slate-900">{stats.totalTickets}</p>
              </div>
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="h-12 w-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30"
              >
                <Ticket className="h-6 w-6 text-white" />
              </motion.div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          whileHover={{ y: -4, scale: 1.02 }}
        >
          <Card
            className="p-6 cursor-pointer glass-card shadow-lg hover:shadow-xl transition-all duration-300 border-purple-200/30"
            onClick={() => navigate('/users')}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 mb-1">Utilisateurs</p>
                <p className="text-slate-900">{stats.totalUsers}</p>
              </div>
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="h-12 w-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30"
              >
                <Users className="h-6 w-6 text-white" />
              </motion.div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          whileHover={{ y: -4, scale: 1.02 }}
        >
          <Card className="p-6 glass-card shadow-lg hover:shadow-xl transition-all duration-300 border-green-200/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 mb-1">Taux résolution</p>
                <p className="text-slate-900">
                  {stats.totalTickets
                    ? ((stats.resolved / stats.totalTickets) * 100).toFixed(1)
                    : '0.0'}
                  %
                </p>
              </div>
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="h-12 w-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/30"
              >
                <CheckCircle className="h-6 w-6 text-white" />
              </motion.div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          whileHover={{ y: -4, scale: 1.02 }}
        >
          <Card
            className="p-6 cursor-pointer glass-card shadow-lg hover:shadow-xl transition-all duration-300 border-red-200/30"
            onClick={() => navigate('/sla')}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 mb-1">Conformité SLA</p>
                <p className="text-slate-900">{slaCompliance}%</p>
              </div>
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="h-12 w-12 bg-gradient-to-br from-red-500 to-rose-500 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/30"
              >
                <AlertCircle className="h-6 w-6 text-white" />
              </motion.div>
            </div>
            <p className="text-xs text-slate-500 mt-4">{slas.length} SLA configurés</p>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="p-6 glass-card shadow-lg">
            <h3 className="text-slate-900 mb-4">Tickets par agent</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={ticketsByAgent}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="tickets" fill="#2563eb" name="Total" />
                <Bar dataKey="resolved" fill="#22c55e" name="Résolus" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="p-6 glass-card shadow-lg">
            <h3 className="text-slate-900 mb-4">Répartition par statut</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={ticketsByStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {ticketsByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          whileHover={{ y: -4, scale: 1.02 }}
        >
          <Card
            className="p-6 cursor-pointer glass-card shadow-lg hover:shadow-xl transition-all duration-300"
            onClick={() => navigate('/users')}
          >
            <h3 className="text-gray-900 mb-4">Gestion des utilisateurs</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Clients</span>
                <span className="text-gray-900">{clients.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Agents</span>
                <span className="text-gray-900">{agents.length}</span>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          whileHover={{ y: -4, scale: 1.02 }}
        >
          <Card
            className="p-6 cursor-pointer glass-card shadow-lg hover:shadow-xl transition-all duration-300"
            onClick={() => navigate('/categories')}
          >
            <h3 className="text-gray-900 mb-2">Catégories</h3>
            <p className="text-gray-600 mb-4">Gérer les catégories de tickets</p>
            <p className="text-gray-900 font-semibold">{categories.length} catégories actives</p>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          whileHover={{ y: -4, scale: 1.02 }}
        >
          <Card
            className="p-6 cursor-pointer glass-card shadow-lg hover:shadow-xl transition-all duration-300"
            onClick={() => navigate('/sla')}
          >
            <h3 className="text-gray-900 mb-2">SLA Configuration</h3>
            <p className="text-gray-600 mb-4">Définir les temps de réponse</p>
            <p className="text-gray-900 font-semibold">{slas.length} SLA disponibles</p>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
