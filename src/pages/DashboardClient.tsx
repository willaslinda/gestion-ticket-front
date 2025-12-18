import { Plus, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { TicketCard } from '../components/TicketCard';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ticketService } from '../services/ticketService';
import { filterTicketsForClient } from '../utils/helpers';
import type { Ticket } from '../types';

export function DashboardClient() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<Ticket[]>([]);

  useEffect(() => {
    let mounted = true;
    ticketService.getAllTickets()
      .then(list => {
        if (!mounted) return;
        setTickets(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (!mounted) return;
        setTickets([]);
      });
    return () => { mounted = false; };
  }, []);

  const myTickets = filterTicketsForClient(tickets, user?.id);
  
  const stats = {
    total: myTickets.length,
    enCours: myTickets.filter(t => t.status === 'en_cours').length,
    resolu: myTickets.filter(t => t.status === 'resolu').length,
  };

  const displayName = user.name || (user as any).nom || '';
  return (
    <div className="space-y-6">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-gray-900 mb-2">
            Bienvenue, {displayName}
          </h2>
          <p className="text-slate-600">Gérez vos demandes de support</p>
        </div>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button 
            onClick={() => navigate('/tickets/create')}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-500/30"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nouveau ticket
          </Button>
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
        >
          <Card className="p-6 bg-white shadow-lg hover:shadow-xl transition-all duration-300 border-blue-200/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 mb-1">Total</p>
                <p className="text-slate-900">{stats.total}</p>
              </div>
              <motion.div 
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="h-12 w-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30"
              >
                <TrendingUp className="h-6 w-6 text-white" />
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
          <Card className="p-6 bg-white shadow-lg hover:shadow-xl transition-all duration-300 border-yellow-200/30">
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
          <Card className="p-6 bg-white shadow-lg hover:shadow-xl transition-all duration-300 border-green-200/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 mb-1">Résolus</p>
                <p className="text-slate-900">{stats.resolu}</p>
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
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <h3 className="text-slate-900 mb-4">Mes tickets récents</h3>
        <div className="grid grid-cols-1 gap-4">
          {myTickets.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="p-8 text-center bg-white shadow-lg">
                <p className="text-slate-500 mb-4">Vous n'avez aucun ticket</p>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button 
                    onClick={() => navigate('/tickets/create')}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-500/30"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Créer votre premier ticket
                  </Button>
                </motion.div>
              </Card>
            </motion.div>
          ) : (
            myTickets.slice(0, 5).map((ticket, index) => (
              <motion.div
                key={ticket.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.05 }}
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
