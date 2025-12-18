import api from './api';
import { User } from '../types';

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  nom: string;
  email: string;
  password: string;
  role?: string;
}

interface LoginResponse {
  message: string;
  token: string;
  user: {
    id: number;
    nom: string;
    email: string;
    role: string;
  };
}

interface RegisterResponse {
  id: number;
  nom: string;
  email: string;
  role: string;
}

export const authService = {
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', {
      email: credentials.email,
      mot_de_passe: credentials.password,
    });
    const data = response.data;
    if (data && data.token) {
      localStorage.setItem('token', data.token);
    }
    return data;
  },

  register: async (data: RegisterData): Promise<RegisterResponse> => {
    const response = await api.post<RegisterResponse>('/auth/register', {
      email: data.email,
      nom: data.nom,
      mot_de_passe: data.password,
      role: data.role || 'client',
    });
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    // Autres nettoyages si nécessaire
  },

  getCurrentUser: async () => {
    try {
      const response = await api.get<User>('/auth/me');
      return response.data;
    } catch (error) {
      localStorage.removeItem('token');
      throw error;
    }
  },
};
