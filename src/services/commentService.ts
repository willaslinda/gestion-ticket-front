import api from './api';
import { Comment } from '../types';

interface CommentData {
  contenu: string;
  ticketId: string;
}

// Fonction de mapping pour transformer les données serveur vers le format frontend
function extractAuthor(server: any) {
  const source = server.auteur ?? server.Author ?? server.utilisateur ?? server.user ?? null;
  if (!source) return undefined;
  const id = source.id ?? source.auteur_id ?? server.auteur_id ?? server.user_id;
  const nom = source.nom ?? source.name ?? server.nom ?? server.name ?? 'Utilisateur';
  return {
    id: Number(id),
    email: source.email ?? '',
    nom,
    role: source.role ?? 'client',
    date_creation: source.date_creation ?? new Date().toISOString(),
    name: source.name ?? nom,
    avatar: source.avatar ?? undefined,
  };
}

function mapServerCommentToUi(server: any): Comment {
  const author = extractAuthor(server);

  return {
    id: String(server.id),
    ticketId: String(server.ticket_id),
    userId: String(server.auteur_id),
    content: server.message,
    createdAt: server.date_creation ?? server.createdAt ?? new Date().toISOString(),
    author,
  };
}

export const commentService = {
  getTicketComments: async (ticketId: string): Promise<Comment[]> => {
    const { data } = await api.get(`/comments/ticket/${ticketId}`);
    return Array.isArray(data) ? data.map(mapServerCommentToUi) : [];
  },

  createComment: async (data: CommentData): Promise<Comment> => {
    // Transformer les données frontend vers le format serveur
    const serverData = {
      ticket_id: data.ticketId,
      message: data.contenu,
    };
    const response = await api.post('/comments', serverData);
    return mapServerCommentToUi(response.data);
  },

  updateComment: async (id: string, contenu: string): Promise<Comment> => {
    // Le serveur attend 'message' au lieu de 'contenu'
    const response = await api.put(`/comments/${id}`, { message: contenu });
    return mapServerCommentToUi(response.data);
  },

  deleteComment: async (id: string): Promise<void> => {
    await api.delete(`/comments/${id}`);
  },
};
