import api from './api';
import { Ticket } from '../types';

interface CreateTicketData {
  titre: string;
  description: string;
  categorie_id: string | number;
  priorite_id: string | number;
}

interface UpdateTicketData {
  titre?: string;
  description?: string;
  categorie_id?: string | number;
  priorite_id?: string | number;
  status_id?: string | number;
  agent_assigne_id?: string | number;
}

export const ticketService = {
  getAllTickets: async (): Promise<Ticket[]> => {
    const { data } = await api.get('/tickets');
    return Array.isArray(data) ? data.map(mapServerTicketToUi) : [];
  },

  getTicketById: async (id: string): Promise<Ticket & { _raw?: any }> => {
    const { data } = await api.get(`/tickets/${id}`);
    const mapped = mapServerTicketToUi(data);
    // Conserver les données brutes pour accéder aux relations (agent, demandeur, etc.)
    return { ...mapped, _raw: data };
  },

  createTicket: async (data: CreateTicketData) => {
    const response = await api.post('/tickets', data);
    return mapServerTicketToUi(response.data);
  },

  updateTicket: async (id: string, data: UpdateTicketData) => {
    const response = await api.put(`/tickets/${id}`, data);
    return mapServerTicketToUi(response.data);
  },

  deleteTicket: async (id: string) => {
    const response = await api.delete(`/tickets/${id}`);
    return response.data;
  },

  // Méthodes spécifiques pour les agents et admins
  // Les routes d'assignation/statut dédiées ne sont pas présentes côté serveur

  // Méthodes pour filtrer les tickets
  // Non disponibles côté serveur; utilisez getAllTickets avec rôles côté serveur
};

function mapServerTicketToUi(server: any): Ticket {
  return {
    id: String(server.id),
    title: server.titre,
    description: server.description,
    status: normalizeStatus(server.status_id, server.Status),
    priority: normalizePriority(server.priorite_id, server.Priorite),
    categoryId: server.categorie_id
      ? String(server.categorie_id)
      : String(server.Categorie?.id ?? ''),
    clientId: server.demandeur_id
      ? String(server.demandeur_id)
      : String(server.demandeur?.id ?? ''),
    assignedTo: server.agent_assigne_id
      ? String(server.agent_assigne_id)
      : server.agent
        ? String(server.agent.id)
        : undefined,
    slaId: server.sla_initial_id
      ? String(server.sla_initial_id)
      : server.SLA
        ? String(server.SLA.id)
        : undefined,
    slaDeadline: server.sla_deadline ?? undefined,
    createdAt: server.date_creation ?? server.createdAt ?? new Date().toISOString(),
    updatedAt: server.date_mise_a_jour ?? server.updatedAt ?? new Date().toISOString(),
  };
}

function normalizeStatus(statusId: any, statusObj: any) {
  if (statusObj?.code) return statusObj.code;
  switch (String(statusId)) {
    case '1':
      return 'nouveau';
    case '2':
      return 'en_cours';
    case '3':
      return 'en_attente';
    case '4':
      return 'resolu';
    case '5':
      return 'ferme';
    default:
      return 'nouveau';
  }
}

function normalizePriority(priorityId: any, priorityObj: any) {
  if (priorityObj?.code) return priorityObj.code;
  switch (String(priorityId)) {
    case '1':
      return 'basse';
    case '2':
      return 'moyenne';
    case '3':
      return 'haute';
    case '4':
      return 'critique';
    default:
      return 'moyenne';
  }
}
