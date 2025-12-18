// Types pour la plateforme FlowDesk+

export type UserRole = 'client' | 'agent' | 'admin';

export type TicketStatus = 'nouveau' | 'en_cours' | 'en_attente' | 'resolu' | 'ferme';

export type TicketPriority = 'basse' | 'moyenne' | 'haute' | 'critique';

export interface User {
  id: number;
  email: string;
  nom: string;
  role: UserRole;
  avatar?: string;
  date_creation: string | Date;
  name?: string; // alias for nom
}

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface SLA {
  id: string;
  name: string;
  maxResponseTime: number; // en heures
  maxResolutionTime: number; // en heures
  categoryId?: string;
  priorityId?: string;
  priorityLabel?: string;
  description?: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  categoryId: string;
  clientId: string;
  assignedTo?: string;
  slaId?: string;
  slaDeadline?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  ticketId: string;
  userId: string;
  content: string;
  createdAt: string;
  author?: User;
}

export interface TicketHistory {
  id: string;
  ticketId: string;
  userId: string;
  field: string;
  oldValue: string;
  newValue: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  ticketId?: string;
  message: string;
  type: 'update' | 'sla_exceeded' | 'new_comment' | 'assigned';
  read: boolean;
  createdAt: string;
}
