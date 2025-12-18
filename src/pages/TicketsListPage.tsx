import React from 'react';
import { TicketCard } from '../components/TicketCard';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import { ticketService } from '../services/ticketService';
import { Ticket } from '../types';
import { useNavigate } from 'react-router-dom';

export function TicketsListPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setIsLoading(true);
        const fetchedTickets: Ticket[] | undefined = await ticketService.getAllTickets();
        setTickets(Array.isArray(fetchedTickets) ? fetchedTickets : []);
        setError(null);
      } catch (err) {
        setError('Erreur lors du chargement des tickets');
        console.error('Failed to fetch tickets:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTickets();
  }, [user]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900 mb-2">Tous les tickets</h2>
        {!isLoading && (
          <p className="text-gray-600">
            {tickets.length} ticket{tickets.length > 1 ? 's' : ''}
          </p>
        )}
      </div>

      {isLoading ? (
        <div className="text-center py-4">
          <p>Chargement des tickets...</p>
        </div>
      ) : error ? (
        <div className="text-center py-4 text-red-600">
          <p>{error}</p>
        </div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-4 text-gray-600">
          <p>Aucun ticket trouvé</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {tickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onClick={() => navigate(`/tickets/${ticket.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
