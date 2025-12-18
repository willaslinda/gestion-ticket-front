import React, { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, Clock, User, Tag, Calendar, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { BadgeStatut } from '../components/BadgeStatut';
import { CommentBox } from '../components/CommentBox';
import { UserAvatar } from '../components/UserAvatar';
import { Ticket, TicketStatus, TicketPriority, User as IUser, Category } from '../types';
import {
  getPriorityColor,
  getPriorityLabel,
  formatDate,
  formatRelativeTime,
  calculateSLARemaining,
} from '../utils/helpers';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { ticketService } from '../services/ticketService';
import { userService } from '../services/userService';
import { categoryService } from '../services/categoryService';
import { notificationService } from '../services/notificationService';
import { useParams, useNavigate } from 'react-router-dom';
import { Notification, TicketHistory } from '../types';

export function TicketDetailPage() {
  const { user } = useAuth();
  const { id: idParam } = useParams();
  const navigate = useNavigate();
  const normalizedId = String(idParam ?? '').startsWith('ticket-')
    ? String(idParam).replace(/^ticket-/, '')
    : String(idParam ?? '');
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [status, setStatus] = useState<TicketStatus>('nouveau');
  const [priority, setPriority] = useState<TicketPriority>('moyenne');
  const [client, setClient] = useState<IUser | null>(null);
  const [assignedAgent, setAssignedAgent] = useState<IUser | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [history, setHistory] = useState<TicketHistory[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showAllHistory, setShowAllHistory] = useState<boolean>(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        if (!normalizedId) throw new Error('Aucun identifiant fourni');
        const fetchedTicket = await ticketService.getTicketById(normalizedId);
        setTicket(fetchedTicket);
        setStatus(fetchedTicket.status);
        setPriority(fetchedTicket.priority);

        // Utiliser les données déjà incluses dans la réponse du ticket si disponibles
        const rawData = (fetchedTicket as any)._raw;
        const clientRes = rawData?.demandeur
          ? { ...rawData.demandeur, name: rawData.demandeur.nom }
          : null;
        const agentRes = rawData?.agent ? { ...rawData.agent, name: rawData.agent.nom } : null;
        const categoryRes = rawData?.Categorie ? rawData.Categorie : null;

        // Si les données ne sont pas incluses, faire des appels API
        const fetchClient =
          !clientRes && fetchedTicket.clientId
            ? userService.getUserById(String(fetchedTicket.clientId)).catch((err) => {
                console.warn('Erreur récupération client:', err);
                return null;
              })
            : Promise.resolve(clientRes);

        const fetchAgent =
          !agentRes && fetchedTicket.assignedTo
            ? userService.getUserById(String(fetchedTicket.assignedTo)).catch((err) => {
                // Si l'erreur est 403 (accès refusé), on retourne null sans log d'erreur
                if (err?.response?.status === 403) {
                  console.warn("Accès refusé pour récupérer les informations de l'agent assigné");
                } else {
                  console.warn('Erreur récupération agent:', err);
                }
                return null;
              })
            : Promise.resolve(agentRes);

        const fetchCategory =
          !categoryRes && fetchedTicket.categoryId
            ? categoryService.getCategoryById(String(fetchedTicket.categoryId)).catch((err) => {
                console.warn('Erreur récupération catégorie:', err);
                return null;
              })
            : Promise.resolve(categoryRes);

        const [finalClientRes, finalAgentRes, finalCategoryRes] = await Promise.all([
          fetchClient,
          fetchAgent,
          fetchCategory,
        ]);

        setClient(
          finalClientRes
            ? { ...finalClientRes, name: finalClientRes.name ?? finalClientRes.nom }
            : null
        );
        setAssignedAgent(
          finalAgentRes ? { ...finalAgentRes, name: finalAgentRes.name ?? finalAgentRes.nom } : null
        );
        setCategory(finalCategoryRes ?? null);

        // Récupérer les notifications et l'historique du ticket
        // Utiliser les données déjà incluses si disponibles (rawData déjà défini plus haut)

        // Historique depuis les données brutes
        if (rawData?.historique && Array.isArray(rawData.historique)) {
          const mappedHistory: TicketHistory[] = rawData.historique.map((h: any) => ({
            id: String(h.id),
            ticketId: String(h.ticket_id),
            userId: String(h.utilisateur_id_modifiant),
            field: h.champ_modifie,
            oldValue: h.ancienne_valeur,
            newValue: h.nouvelle_valeur,
            createdAt: h.createdAt ?? h.date_creation ?? new Date().toISOString(),
          }));
          setHistory(mappedHistory);
        } else {
          setHistory([]);
        }

        // Notifications depuis les données brutes ou via API
        if (rawData?.notifications && Array.isArray(rawData.notifications)) {
          const mappedNotifications: Notification[] = rawData.notifications.map((n: any) => ({
            id: String(n.id),
            userId: String(n.user_id),
            ticketId: n.ticket_id ? String(n.ticket_id) : undefined,
            message: n.message,
            type: n.type as Notification['type'],
            read: n.read ?? false,
            createdAt: n.createdAt ?? new Date().toISOString(),
          }));
          setNotifications(mappedNotifications);
        } else {
          // Récupérer via API si non inclus
          (notificationService as any)
            .getForTicket(normalizedId)
            .then(setNotifications)
            .catch((err: any) => {
              console.warn('Erreur récupération notifications:', err);
              setNotifications([]);
            });
        }

        setError(null);
      } catch (e) {
        console.error('Erreur lors du chargement du ticket:', e);
        setError('Erreur lors du chargement du ticket');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [normalizedId]);

  const refreshNotifications = async () => {
    try {
      const list = await (notificationService as any).getForTicket(normalizedId);
      setNotifications(Array.isArray(list) ? list : []);
    } catch (err) {
      // ignore refresh errors
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">Chargement du ticket...</p>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">{error ?? 'Ticket non trouvé'}</p>
        <Button onClick={() => navigate('/tickets')}>Retour à la liste des tickets</Button>
      </div>
    );
  }

  const sla = calculateSLARemaining(ticket.slaDeadline);

  const handleStatusChange = (newStatus: string) => {
    setStatus(newStatus as TicketStatus);
    try {
      ticketService.updateTicket(ticket.id, {
        status_id: mapStatusToServerId(newStatus as TicketStatus),
      });
    } catch (e) {}
    toast.success('Statut mis à jour');
  };

  const handlePriorityChange = (newPriority: string) => {
    setPriority(newPriority as TicketPriority);
    try {
      ticketService.updateTicket(ticket.id, {
        priorite_id: mapPriorityToServerId(newPriority as TicketPriority),
      });
    } catch (e) {}
    toast.success('Priorité mise à jour');
  };

  const handleCloseTicket = () => {
    setStatus('ferme');
    try {
      ticketService.updateTicket(ticket.id, { status_id: mapStatusToServerId('ferme') });
    } catch (e) {}
    toast.success('Ticket fermé');
  };

  const isAgent = user?.role === 'agent' || user?.role === 'admin';
  const isClient = user?.role === 'client';

  const historiqueStatus = (id: string) => {
    switch (id) {
      case '1':
        return 'Nouveau';
      case '2':
        return 'En cours';
      case '3':
        return 'En attente';
      case '4':
        return 'Résolu';
      case '5':
        return 'Fermé';
      default:
        return 'Inconnu';
    }
  };

  const getDisplayedHistory = (items: TicketHistory[], showAll: boolean): TicketHistory[] => {
    return showAll ? items : items.slice(0, 5);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/tickets')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-gray-500">{ticket.id}</span>
            <BadgeStatut status={status} />
            {sla.isExpired && (
              <span className="flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded">
                <AlertCircle className="h-4 w-4" />
                SLA dépassé
              </span>
            )}
          </div>
          <h2 className="text-gray-900">{ticket.title}</h2>
        </div>
        {isClient && status === 'resolu' && (
          <Button onClick={handleCloseTicket}>Clôturer le ticket</Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h3 className="text-gray-900 mb-4">Description</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
          </Card>

          <Card className="p-6">
            <h3 className="text-gray-900 mb-4">Historique</h3>
            <div className="space-y-3">
              {history.length === 0 ? (
                <p className="text-gray-500">Aucun historique</p>
              ) : (
                <>
                  {getDisplayedHistory(history, showAllHistory).map((item) => (
                    <div key={item.id} className="border-l-2 border-gray-200 pl-4 py-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-900">
                          {item.field === 'création'
                            ? 'Ticket créé'
                            : item.field === 'status_id'
                              ? 'Statut modifié'
                              : item.field === 'priorite_id'
                                ? 'Priorité modifiée'
                                : item.field}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatRelativeTime(item.createdAt)}
                        </span>
                      </div>
                      {item.oldValue && item.newValue && (
                        <div className="text-sm text-gray-600">
                          <span className="line-through text-gray-400">
                            {historiqueStatus(item.oldValue)}
                          </span>
                          {' → '}
                          <span className="font-medium">{historiqueStatus(item.newValue)}</span>
                        </div>
                      )}
                      {item.field === 'création' && item.newValue && (
                        <div className="text-sm text-gray-600">{item.newValue}</div>
                      )}
                    </div>
                  ))}
                  {history.length > 5 && (
                    <Button
                      variant="outline"
                      className="w-full mt-4"
                      onClick={() => setShowAllHistory(!showAllHistory)}
                    >
                      {showAllHistory
                        ? 'Afficher moins'
                        : `Afficher les ${history.length - 5} entrées restantes`}
                    </Button>
                  )}
                </>
              )}
            </div>
          </Card>

          {/* {notifications.length > 0 && (
            <Card className="p-6">
              <h3 className="text-gray-900 mb-4">Notifications</h3>
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <div 
                    key={notification.id} 
                    className={`p-3 rounded-lg border ${
                      notification.read 
                        ? 'bg-gray-50 border-gray-200' 
                        : 'bg-blue-50 border-blue-200'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className={`text-sm ${notification.read ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatRelativeTime(notification.createdAt)}
                        </p>
                      </div>
                      {!notification.read && (
                        <span className="ml-2 h-2 w-2 rounded-full bg-blue-500"></span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )} */}

          <Card className="p-6">
            <CommentBox ticketId={ticket.id} onCommentAdded={refreshNotifications} />
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <h3 className="text-gray-900 mb-4">Informations</h3>

            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <User className="h-5 w-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <p className="text-gray-600 mb-1">Client</p>
                  {client && (
                    <div className="flex items-center gap-2">
                      <UserAvatar user={client} size="sm" />
                      <span className="text-gray-900">{client.name ?? (client as any).nom}</span>
                    </div>
                  )}
                </div>
              </div>

              {assignedAgent && (
                <div className="flex items-start gap-3">
                  <User className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-gray-600 mb-1">Assigné à</p>
                    <div className="flex items-center gap-2">
                      <UserAvatar user={assignedAgent} size="sm" />
                      <span className="text-gray-900">
                        {assignedAgent.name ?? (assignedAgent as any).nom}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <Tag className="h-5 w-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <p className="text-gray-600 mb-1">Catégorie</p>
                  <p className="text-gray-900">{category?.name ?? (category as any)?.nom}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <p className="text-gray-600 mb-1">Créé le</p>
                  <p className="text-gray-900">{formatDate(ticket.createdAt)}</p>
                </div>
              </div>

              {ticket.slaDeadline && (
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-gray-600 mb-1">SLA</p>
                    <p className={sla.isExpired ? 'text-red-600' : 'text-gray-900'}>
                      {sla.remaining}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {isAgent && (
            <Card className="p-6 space-y-4">
              <h3 className="text-gray-900 mb-4">Actions</h3>

              <div className="space-y-3">
                <div className="space-y-2">
                  <Label>Statut</Label>
                  <Select value={status} onValueChange={handleStatusChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nouveau">Nouveau</SelectItem>
                      <SelectItem value="en_cours">En cours</SelectItem>
                      <SelectItem value="en_attente">En attente</SelectItem>
                      <SelectItem value="resolu">Résolu</SelectItem>
                      <SelectItem value="ferme">Fermé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Priorité</Label>
                  <Select value={priority} onValueChange={handlePriorityChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basse">Basse</SelectItem>
                      <SelectItem value="moyenne">Moyenne</SelectItem>
                      <SelectItem value="haute">Haute</SelectItem>
                      <SelectItem value="critique">Critique</SelectItem>
                    </SelectContent>
                  </Select>
                  {/* <span className={`inline-flex items-center px-2 py-1 rounded border ${getPriorityColor(priority)}`}>
                    {getPriorityLabel(priority)}
                  </span> */}
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <label className="text-gray-700">{children}</label>;
}

function mapStatusToServerId(status: TicketStatus): number {
  switch (status) {
    case 'nouveau':
      return 1;
    case 'en_cours':
      return 2;
    case 'en_attente':
      return 3;
    case 'resolu':
      return 4;
    case 'ferme':
      return 5;
    default:
      return 1;
  }
}

function mapPriorityToServerId(priority: TicketPriority): number {
  switch (priority) {
    case 'basse':
      return 1;
    case 'moyenne':
      return 2;
    case 'haute':
      return 3;
    case 'critique':
      return 4;
    default:
      return 2;
  }
}
