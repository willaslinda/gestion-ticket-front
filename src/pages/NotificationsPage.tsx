import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { useAuth } from '../context/AuthContext';
import { notificationService } from '../services/notificationService';
import { formatRelativeTime } from '../utils/helpers';

export function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    notificationService
      .getForUser(String(user.id))
      .then(setNotifications)
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  }, [user?.id]);

  const markAsRead = async (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
    try {
      await notificationService.markAsRead(notificationId);
      window.dispatchEvent(new Event('notifications:updated'));
    } catch (err) {
      console.error('Erreur markAsRead notification:', err);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: false } : n))
      );
    }
  };

  const handleViewTicket = async (notification: any) => {
    if (!notification.ticketId) return;
    await markAsRead(notification.id);
    navigate(`/tickets/${notification.ticketId}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900 mb-2">Notifications</h2>
        {!loading && (
          <p className="text-gray-600">
            {notifications.length} notification{notifications.length > 1 ? 's' : ''}
          </p>
        )}
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">Chargement...</div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-8 text-gray-500">Aucune notification</div>
      ) : (
        <div className="space-y-4">
          {(showAll ? notifications : notifications.slice(0, 10)).map((n) => (
            <Card key={n.id} className={`p-4 glass-card ${!n.read ? 'bg-blue-50' : ''}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className={`mb-1 ${n.read ? 'text-gray-700' : 'text-gray-900 font-medium'}`}>
                    #ID {n.id} — {n.message}
                  </p>
                  <p className="text-gray-500 text-sm">{formatRelativeTime(n.createdAt)}</p>
                </div>
                <div className="shrink-0 flex gap-2">
                  {n.ticketId && (
                    <Button variant="outline" size="sm" onClick={() => handleViewTicket(n)}>
                      Voir le ticket
                    </Button>
                  )}
                  {!n.read && (
                    <Button variant="ghost" size="sm" onClick={() => markAsRead(n.id)}>
                      Marquer comme lue
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
          {notifications.length > 10 && (
            <div className="w-full">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setShowAll((prev) => !prev)}
              >
                {showAll
                  ? 'Afficher moins'
                  : `Afficher les ${notifications.length - 10} entrées restantes`}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
