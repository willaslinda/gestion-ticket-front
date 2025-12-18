import { useCallback, useEffect, useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { Button } from './ui/button';
import { useAuth } from '../context/AuthContext';
import { formatRelativeTime } from '../utils/helpers';
import { notificationService } from '../services/notificationService';

interface NotificationDropdownProps {
  onNotificationClick?: (ticketId: string) => void;
  onIconClick?: () => void;
}

export function NotificationDropdown({
  onNotificationClick,
  onIconClick,
}: NotificationDropdownProps) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const fetchNotifications = useCallback(() => {
    if (!user?.id) return;
    notificationService
      .getForUser(String(user.id))
      .then(setNotifications)
      .catch(() => setNotifications([]));
  }, [user?.id]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    const handler = () => fetchNotifications();
    window.addEventListener('notifications:updated', handler);
    return () => {
      window.removeEventListener('notifications:updated', handler);
    };
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAsRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await notificationService.markAsRead(id);
      window.dispatchEvent(new Event('notifications:updated'));
    } catch (err) {
      console.error('Erreur markAsRead notification:', err);
      // revert state on error
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: false } : n)));
    }
  };

  const handleNotificationClick = async (notification: any) => {
    await handleMarkAsRead(notification.id);
    if (notification.ticketId && onNotificationClick) {
      onNotificationClick(notification.ticketId);
    }
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        className="relative"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) {
            fetchNotifications();
          }
        }}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </Button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 glass-card rounded-xl shadow-lg border border-gray-200 z-50">
          <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200">
            <span className="text-sm font-medium text-gray-700">Notifications</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                window.dispatchEvent(new Event('notifications:updated'));
                onIconClick?.();
                setIsOpen(false);
              }}
            >
              Voir tout
            </Button>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-gray-500">Aucune notification</div>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification.id}
                  className={`w-full text-left px-4 py-3 border-b border-gray-100 hover:bg-gray-50 focus:outline-none ${
                    notification.read ? 'text-gray-600' : 'bg-blue-50'
                  }`}
                  onClick={async () => {
                    await handleNotificationClick(notification);
                    setIsOpen(false);
                  }}
                >
                  <div className="flex items-start gap-2">
                    {!notification.read && (
                      <span className="mt-1 h-2 w-2 rounded-full bg-blue-500"></span>
                    )}
                    <div className="flex-1">
                      <p
                        className={`text-sm ${notification.read ? 'text-gray-600' : 'text-gray-900 font-medium'}`}
                      >
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatRelativeTime(notification.createdAt)}
                      </p>
                    </div>
                    {!notification.read && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2"
                        onClick={async (e) => {
                          e.stopPropagation();
                          await handleMarkAsRead(notification.id);
                        }}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
