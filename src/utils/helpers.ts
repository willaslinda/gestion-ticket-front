import { TicketStatus, TicketPriority } from '../types';
import type { Ticket } from '../types';

export function getStatusColor(status: TicketStatus): string {
  switch (status) {
    case 'nouveau':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'en_cours':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'en_attente':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    case 'resolu':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'ferme':
      return 'bg-slate-100 text-slate-800 border-slate-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}

export function getPriorityColor(priority: TicketPriority): string {
  switch (priority) {
    case 'basse':
      return 'bg-gray-100 text-gray-700 border-gray-200';
    case 'moyenne':
      return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'haute':
      return 'bg-orange-100 text-orange-700 border-orange-200';
    case 'critique':
      return 'bg-red-100 text-red-700 border-red-200';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-200';
  }
}

export function getStatusLabel(status: TicketStatus): string {
  switch (status) {
    case 'nouveau':
      return 'Nouveau';
    case 'en_cours':
      return 'En cours';
    case 'en_attente':
      return 'En attente';
    case 'resolu':
      return 'Résolu';
    case 'ferme':
      return 'Fermé';
    default:
      return status;
  }
}

export function getPriorityLabel(priority: TicketPriority): string {
  switch (priority) {
    case 'basse':
      return 'Basse';
    case 'moyenne':
      return 'Moyenne';
    case 'haute':
      return 'Haute';
    case 'critique':
      return 'Critique';
    default:
      return priority;
  }
}

export function formatDate(date: string | Date): string {
  const dateObject = date instanceof Date ? date : new Date(date);
  if (isNaN(dateObject.getTime())) {
    return 'Date invalide';
  }
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(dateObject);
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInMinutes < 1) return "À l'instant";
  if (diffInMinutes < 60) return `Il y a ${diffInMinutes} min`;
  if (diffInHours < 24) return `Il y a ${diffInHours}h`;
  if (diffInDays < 7) return `Il y a ${diffInDays}j`;

  return formatDate(dateString);
}

export function calculateSLARemaining(deadline?: string): {
  remaining: string;
  isExpired: boolean;
  percentage: number;
} {
  if (!deadline) {
    return { remaining: 'N/A', isExpired: false, percentage: 100 };
  }

  const now = new Date();
  const deadlineDate = new Date(deadline);
  const diffInMs = deadlineDate.getTime() - now.getTime();
  const diffInHours = diffInMs / (1000 * 60 * 60);

  if (diffInHours < 0) {
    return {
      remaining: 'Expiré',
      isExpired: true,
      percentage: 0,
    };
  }

  if (diffInHours < 1) {
    const minutes = Math.floor(diffInMs / (1000 * 60));
    return {
      remaining: `${minutes} min`,
      isExpired: false,
      percentage: 10,
    };
  }

  if (diffInHours < 24) {
    return {
      remaining: `${Math.floor(diffInHours)}h`,
      isExpired: false,
      percentage: diffInHours > 4 ? 50 : 20,
    };
  }

  const days = Math.floor(diffInHours / 24);
  return {
    remaining: `${days}j`,
    isExpired: false,
    percentage: 80,
  };
}

export function getInitials(name?: string): string {
  if (!name) return '??';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Retourne les tickets appartenant au client connecté.
 * - Compare les `clientId` de façon sûre en les convertissant en chaîne.
 * - Retourne un tableau vide si `tickets` est falsy ou `clientId` absent.
 */
export function filterTicketsForClient(
  tickets: Ticket[] | undefined | null,
  clientId?: string | number | null
): Ticket[] {
  if (!tickets || clientId == null) return [];
  return tickets.filter((t) => String(t.clientId) === String(clientId));
}
