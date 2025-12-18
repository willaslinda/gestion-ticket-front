import api from './api';
import { Notification } from '../types';
import { ticketService } from './ticketService';

// Fonction de mapping pour transformer les données serveur vers le format frontend
function mapServerNotificationToUi(server: any): Notification {
  return {
    id: String(server.id),
    userId: String(server.user_id),
    ticketId: server.ticket_id ? String(server.ticket_id) : undefined,
    message: server.message,
    type: server.type as Notification['type'],
    read: server.read ?? false,
    createdAt: server.createdAt ?? server.created_at ?? new Date().toISOString(),
  };
}

export const notificationService = {
  getForUser: async (userId: string): Promise<Notification[]> => {
    try {
      const { data } = await api.get(`/notifications/user/${userId}`);
      return Array.isArray(data) ? data.map(mapServerNotificationToUi) : [];
    } catch (err) {
      console.warn(
        'Erreur récupération notifications utilisateur, fallback sur méthode locale:',
        err
      );
      // Fallback sur l'ancienne méthode si l'API n'est pas disponible
      const tickets = await ticketService.getAllTickets();
      const notifications: Notification[] = tickets
        .filter((t) => t.clientId === userId || t.assignedTo === userId)
        .map((t) => {
          const isAssigned = t.assignedTo === userId;
          const message = isAssigned
            ? `Nouveau ticket assigné: ${t.title}`
            : `Mise à jour du ticket: ${t.title}`;
          return {
            id: `${t.id}-${t.updatedAt}`,
            userId,
            ticketId: t.id,
            message,
            type: isAssigned ? 'assigned' : 'update',
            read: false,
            createdAt: t.updatedAt,
          } as Notification;
        })
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 20);
      return notifications;
    }
  },

  getForTicket: async (ticketId: string): Promise<Notification[]> => {
    try {
      const { data } = await api.get(`/notifications/ticket/${ticketId}`);
      return Array.isArray(data) ? data.map(mapServerNotificationToUi) : [];
    } catch (err) {
      console.error('Erreur récupération notifications du ticket:', err);
      return [];
    }
  },

  markAsRead: async (notificationId: string): Promise<Notification | null> => {
    try {
      const { data } = await api.patch(`/notifications/${notificationId}/read`);
      return mapServerNotificationToUi(data);
    } catch (err) {
      console.error('Erreur lors du passage de la notification en lue:', err);
      throw err;
    }
  },
};
