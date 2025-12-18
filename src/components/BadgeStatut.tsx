import { TicketStatus } from '../types';
import { motion } from 'framer-motion';
import { getStatusColor, getStatusLabel } from '../utils/helpers';

interface BadgeStatutProps {
  status: TicketStatus;
}

export function BadgeStatut({ status }: BadgeStatutProps) {
  return (
    <motion.span 
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.05 }}
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border shadow-sm ${getStatusColor(status)}`}
    >
      {getStatusLabel(status)}
    </motion.span>
  );
}
