import api from './api';

interface UpdateUserData {
  nom?: string;
  email?: string;
  role?: string;
  mot_de_passe?: string;
}

interface CreateUserData {
  nom: string;
  email: string;
  role: string;
  mot_de_passe: string;
}

export const userService = {
  getAllUsers: async () => {
    const response = await api.get('/users');
    return response.data;
  },

  getUserById: async (id: string | number) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  createUser: async (data: CreateUserData) => {
    const response = await api.post('/users', data);
    return response.data;
  },

  updateUser: async (id: string | number, data: UpdateUserData) => {
    const response = await api.put(`/users/${id}`, data);
    return response.data;
  },

  deleteUser: async (id: string | number) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },

  // Méthodes spécifiques pour l'administration
  changeUserRole: async (userId: string | number, role: string) => {
    const response = await api.put(`/users/${userId}/role`, { role });
    return response.data;
  },

  // Méthodes pour les agents
  getAgents: async () => {
    const response = await api.get('/users/agents');
    return response.data;
  },
};
