import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { User, UserRole } from '../types';
import { authService } from '../services/authService';
import { userService } from '../services/userService';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  updateProfile?: (
    data: Partial<{ nom: string; email: string; mot_de_passe: string }>
  ) => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setIsLoading(false);
          return;
        }

        const userData = await authService.getCurrentUser();
        setUser(userData);
      } catch (error) {
        console.error('Failed to get current user:', error);
        localStorage.removeItem('token');
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await authService.login({ email, password });
      if (response?.token && response?.user) {
        const userData = {
          id: response.user.id,
          email: response.user.email,
          nom: response.user.nom,
          role: response.user.role as UserRole,
          date_creation: new Date().toISOString(),
        };
        setUser(userData);
        return true;
      }
      throw new Error('Réponse de connexion invalide');
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const updateProfile = async (
    data: Partial<{ nom: string; email: string; mot_de_passe: string }>
  ) => {
    if (!user) throw new Error('Utilisateur non connecté');
    const id = (user as any).id || (user as any).ID;
    if (!id) throw new Error("Impossible de déterminer l'identifiant utilisateur");
    try {
      const updated = await userService.updateUser(id, data as any);
      const userData = {
        id: updated.id,
        email: updated.email,
        nom: updated.nom || (updated.name as string) || '',
        role: updated.role as UserRole,
        date_creation: updated.date_creation || new Date().toISOString(),
      };
      setUser(userData as User);
      return updated;
    } catch (err) {
      console.error('Erreur updateProfile:', err);
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, login, logout, isAuthenticated: !!user, isLoading, updateProfile }}
    >
      {isLoading ? (
        // Vous pouvez ajouter ici un composant de chargement
        <div>Chargement...</div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
