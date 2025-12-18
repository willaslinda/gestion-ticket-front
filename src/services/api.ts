import axios from 'axios';

// const BASE_URL = 'http://localhost:4000/api'; // Ajustez selon votre configuration serveur
const BASE_URL = 'https://gestion-ticket-back-xadz.onrender.com/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token d'authentification à chaque requête
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les réponses et les erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Gérer les différents types d'erreurs
    if (error.response) {
      // La requête a été faite et le serveur a répondu avec un code d'erreur
      switch (error.response.status) {
        case 401:
          // Non autorisé - Problème d'authentification
          // Ne pas rediriger automatiquement, laisser le composant gérer
          localStorage.removeItem('token');
          break;
        case 403:
          // Interdit - Problème d'autorisation
          throw new Error(
            "Vous n'avez pas les permissions nécessaires pour effectuer cette action"
          );
        case 404:
          // Non trouvé
          throw new Error("La ressource demandée n'existe pas");
        case 422:
          // Erreur de validation
          if (error.response.data?.errors) {
            const messages = Object.values(error.response.data.errors).flat();
            throw new Error(messages.join('. '));
          }
          break;
        case 500:
          // Erreur serveur
          throw new Error('Une erreur est survenue sur le serveur. Veuillez réessayer plus tard.');
        default:
          // Autres erreurs
          throw new Error('Une erreur est survenue. Veuillez réessayer.');
      }
    } else if (error.request) {
      // La requête a été faite mais aucune réponse n'a été reçue
      throw new Error(
        'Impossible de joindre le serveur. Veuillez vérifier votre connexion internet.'
      );
    } else {
      // Une erreur s'est produite lors de la configuration de la requête
      throw new Error('Une erreur est survenue lors de la préparation de la requête.');
    }

    return Promise.reject(error);
  }
);

export default api;
