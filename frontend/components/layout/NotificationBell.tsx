// ================================================================
// CourtHub — Notification Bell & Dropdown
// ================================================================

'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bell,
  CheckCheck,
  CalendarCheck,
  AlertCircle,
  Info,
  ExternalLink,
} from 'lucide-react';
import { notificationsApi } from '@/lib/api';
import type { Notification } from '@/types';
import { formatRelativeTime } from '@/lib/utils';
import styles from './layout.module.css';

export function NotificationBell() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await notificationsApi.getMine();
      setUnreadCount(res.data.unreadCount || 0);
      setNotifications(res.data.notifications || []);
    } catch {
      // silently fail if unauthenticated or network error
    }
  }, []);

  // Initial fetch and 45-second polling
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 45000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Click outside to close
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  const handleToggle = () => {
    setIsOpen((prev) => !prev);
  };

  const handleMarkAllRead = async () => {
    try {
      setLoading(true);
      await notificationsApi.markAllAsRead();
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const handleClickItem = async (n: Notification) => {
    if (!n.isRead) {
      try {
        await notificationsApi.markAsRead(n.id);
        setNotifications((prev) =>
          prev.map((item) => (item.id === n.id ? { ...item, isRead: true } : item))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch {
        // ignore
      }
    }

    setIsOpen(false);

    if (n.link) {
      router.push(n.link);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'BOOKING_CONFIRMED':
        return <CalendarCheck size={16} className={styles.notifIconSuccess} />;
      case 'BOOKING_CANCELLED':
        return <AlertCircle size={16} className={styles.notifIconDanger} />;
      default:
        return <Info size={16} className={styles.notifIconInfo} />;
    }
  };

  return (
    <div className={styles.notifWrapper} ref={dropdownRef}>
      <button
        className={`${styles.notifTrigger} ${isOpen ? styles.notifTrigger_active : ''}`}
        onClick={handleToggle}
        aria-label="View notifications"
        aria-expanded={isOpen}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className={styles.notifBadge}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className={styles.notifDropdown}>
          <div className={styles.notifHeader}>
            <div className={styles.notifHeaderTitle}>
              <span>Notifications</span>
              {unreadCount > 0 && (
                <span className={styles.notifCountPill}>{unreadCount} new</span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                className={styles.markAllBtn}
                onClick={handleMarkAllRead}
                disabled={loading}
              >
                <CheckCheck size={14} />
                Mark all read
              </button>
            )}
          </div>

          <div className={styles.notifList}>
            {notifications.length === 0 ? (
              <div className={styles.notifEmpty}>
                <div className={styles.notifEmptyIcon}>
                  <Bell size={24} />
                </div>
                <p className={styles.notifEmptyTitle}>No notifications yet</p>
                <p className={styles.notifEmptySubtitle}>
                  We will notify you about your bookings and schedule changes here.
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  className={`${styles.notifItem} ${!n.isRead ? styles.notifItem_unread : ''}`}
                  onClick={() => handleClickItem(n)}
                >
                  <div className={styles.notifItemIconCol}>
                    {getNotificationIcon(n.type)}
                  </div>
                  <div className={styles.notifItemContent}>
                    <div className={styles.notifItemTop}>
                      <span className={styles.notifItemTitle}>{n.title}</span>
                      <span className={styles.notifItemTime}>
                        {formatRelativeTime(n.createdAt)}
                      </span>
                    </div>
                    <p className={styles.notifItemMessage}>{n.message}</p>
                    {n.link && (
                      <span className={styles.notifItemLinkHint}>
                        View details <ExternalLink size={11} />
                      </span>
                    )}
                  </div>
                  {!n.isRead && <span className={styles.notifDot} />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
