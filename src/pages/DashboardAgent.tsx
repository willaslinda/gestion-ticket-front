import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Filter, AlertCircle, Clock, CheckCircle, ListTodo } from 'lucide-react';
import { Card } from '../components/ui/card';
import { TicketCard } from '../components/TicketCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { useAuth } from '../context/AuthContext';
import { TicketStatus, TicketPriority } from '../types';
import { ticketService } from '../services/ticketService';

export function DashboardAgent() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | 'all'>('all');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    ticketService.getAllTickets().then(all => {
      setTickets(Array.isArray(all) ? all : []);
      setLoading(false);
    });
  }, [user?.id]);

  // ne filtre que les tickets assignés à l'agent connecté
  const assignedTickets = tickets.filter((t) => String(t.assignedTo) === String(user?.id));

  const filteredTickets = assignedTickets.filter(ticket => {
    if (statusFilter !== 'all' && ticket.status !== statusFilter) return false;
    if (priorityFilter !== 'all' && ticket.priority !== priorityFilter) return false;
    return true;
  });

  const stats = {
    assigned: assignedTickets.length,
    enCours: assignedTickets.filter(t => t.status === 'en_cours').length,
    resolved: assignedTickets.filter(t => t.status === 'resolu').length,
    slaRisk: assignedTickets.filter(t => {
      if (!t.slaDeadline) return false;
      const deadline = new Date(t.slaDeadline);
      const now = new Date();
      const diff = deadline.getTime() - now.getTime();
      return diff < 4 * 60 * 60 * 1000 && diff > 0;
    }).length,
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-gray-900 mb-2">Tableau de bord Agent</h2>
        <p className="text-slate-600">Gérez vos tickets assignés</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
        >
          <Card className="p-6 border-white shadow-lg hover:shadow-xl transition-all duration-300 border-blue-200/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 mb-1">Assignés</p>
                <p className="text-slate-900">{stats.assigned}</p>
              </div>
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="h-12 w-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30"
              >
                <ListTodo className="h-6 w-6 text-white" />
              </motion.div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
        >
          <Card className="p-6 border-white shadow-lg hover:shadow-xl transition-all duration-300 border-yellow-200/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 mb-1">En cours</p>
                <p className="text-slate-900">{stats.enCours}</p>
              </div>
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="h-12 w-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-yellow-500/30"
              >
                <Clock className="h-6 w-6 text-white" />
              </motion.div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
        >
          <Card className="p-6 border-white shadow-lg hover:shadow-xl transition-all duration-300 border-green-200/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 mb-1">Résolus</p>
                <p className="text-slate-900">{stats.resolved}</p>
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
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
        >
          <Card className="p-6 border-white shadow-lg hover:shadow-xl transition-all duration-300 border-red-200/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 mb-1">SLA à risque</p>
                <p className="text-slate-900">{stats.slaRisk}</p>
              </div>
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="h-12 w-12 bg-gradient-to-br from-red-500 to-rose-500 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/30"
              >
                <AlertCircle className="h-6 w-6 text-white" />
              </motion.div>
            </div>
          </Card>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="flex items-center gap-4 border-white p-4 rounded-xl"
      >
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-slate-500" />
          <span className="text-slate-700">Filtres :</span>
        </div>
        
        <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as TicketStatus | 'all')}>
          <SelectTrigger className="w-48 bg-white border-slate-200">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="nouveau">Nouveau</SelectItem>
            <SelectItem value="en_cours">En cours</SelectItem>
            <SelectItem value="en_attente">En attente</SelectItem>
            <SelectItem value="resolu">Résolu</SelectItem>
            <SelectItem value="ferme">Fermé</SelectItem>
          </SelectContent>
        </Select>

        <Select value={priorityFilter} onValueChange={(value) => setPriorityFilter(value as TicketPriority | 'all')}>
          <SelectTrigger className="w-48 bg-white border-slate-200">
            <SelectValue placeholder="Priorité" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les priorités</SelectItem>
            <SelectItem value="basse">Basse</SelectItem>
            <SelectItem value="moyenne">Moyenne</SelectItem>
            <SelectItem value="haute">Haute</SelectItem>
            <SelectItem value="critique">Critique</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <h3 className="text-slate-900 mb-4">Tickets assignés ({filteredTickets.length})</h3>
        <div className="grid grid-cols-1 gap-4">
          {loading ? (
            <Card className="p-8 text-center text-slate-500 bg-white shadow-md">
              Chargement des tickets...
            </Card>
          ) : filteredTickets.length === 0 ? (
            <Card className="p-8 text-center text-slate-500 bg-white shadow-md">
              Aucun ticket correspondant aux filtres
            </Card>
          ) : (
            filteredTickets.map((ticket, index) => (
              <motion.div
                key={ticket.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + index * 0.05 }}
              >
                <TicketCard
                  ticket={ticket}
                  onClick={() => navigate(`/tickets/${ticket.id}`)}
                />
              </motion.div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
}
