import React, { useEffect, useState } from 'react';
import { Ticket } from '../types';
import { motion } from 'motion/react';
import { BadgeStatut } from './BadgeStatut';
import {
  getPriorityColor,
  getPriorityLabel,
  formatDate,
  calculateSLARemaining,
} from '../utils/helpers';
import { Card } from './ui/card';
import { Clock, AlertCircle } from 'lucide-react';
import { categoryService } from '../services/categoryService';

interface TicketCardProps {
  ticket: Ticket;
  onClick?: () => void;
}

export function TicketCard({ ticket, onClick }: TicketCardProps) {
  const sla = calculateSLARemaining(ticket.slaDeadline);
  const [categoryName, setCategoryName] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!ticket.categoryId) {
        setCategoryName(null);
        return;
      }
      try {
        const category = await categoryService.getCategoryById(String(ticket.categoryId));
        if (!mounted) return;
        setCategoryName(category?.name ?? 'Inconnue');
      } catch (e) {
        if (!mounted) return;
        setCategoryName('Inconnue');
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [ticket.categoryId]);

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className="p-4 border-white hover:shadow-xl transition-all duration-300 cursor-pointer border-slate-200/50 group"
        onClick={onClick}
      >
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-slate-500">{ticket.id}</span>
              <BadgeStatut status={ticket.status} />
            </div>
            <h3 className="text-slate-900 mb-1 truncate group-hover:text-blue-600 transition-colors">
              {ticket.title}
            </h3>
            <p className="text-slate-500 line-clamp-2">{ticket.description}</p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 mt-4">
          <div className="flex items-center gap-4">
            <motion.span
              whileHover={{ scale: 1.05 }}
              className={`inline-flex items-center px-2.5 py-1 rounded-lg border shadow-sm ${getPriorityColor(ticket.priority)}`}
            >
              {getPriorityLabel(ticket.priority)}
            </motion.span>
            {ticket.categoryId && (
              <span className="text-slate-500 px-2.5 py-1 bg-slate-100/50 rounded-lg">
                {categoryName ?? '...'}
              </span>
            )}
          </div>

          {ticket.slaDeadline && (
            <motion.div
              whileHover={{ scale: 1.05 }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg ${
                sla.isExpired ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {sla.isExpired ? <AlertCircle className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
              <span>{sla.remaining}</span>
            </motion.div>
          )}
        </div>

        <div className="mt-3 pt-3 border-t border-slate-200/50 text-slate-500">
          Créé le {formatDate(ticket.createdAt)}
        </div>
      </Card>
    </motion.div>
  );
}
