import api from './api';
import { Category } from '../types';

interface CategoryData {
  nom: string;
  description?: string;
}

export const categoryService = {
  getAllCategories: async (): Promise<Category[]> => {
    const { data } = await api.get('/categories');
    return Array.isArray(data)
      ? data.map((c: any) => ({
          id: String(c.id),
          name: c.nom,
          description: c.description ?? '',
        }))
      : [];
  },

  getCategoryById: async (id: string): Promise<Category> => {
    const { data } = await api.get(`/categories/${id}`);
    return {
      id: String(data.id),
      name: data.nom,
      description: data.description ?? '',
    };
  },

  createCategory: async (data: CategoryData): Promise<Category> => {
    const response = await api.post('/categories', data);
    const created = response.data;
    return {
      id: String(created.id),
      name: created.nom,
      description: created.description ?? '',
    };
  },

  updateCategory: async (id: string, data: CategoryData): Promise<void> => {
    await api.put(`/categories/${id}`, data);
  },

  deleteCategory: async (id: string): Promise<void> => {
    await api.delete(`/categories/${id}`);
  },
};
