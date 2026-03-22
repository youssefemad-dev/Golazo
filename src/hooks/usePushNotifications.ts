/**
 * usePushNotifications — Browser Notification API integration.
 *
 * Provides:
 * - requestPermission(): ask user for notification access
 * - sendNotification(title, body, options): fire a native notification
 * - scheduleHabitReminder(): notify for incomplete habits at a set time
 * - permission: current Notification.permission state
 */

import { useState, useCallback, useEffect } from 'react';

export type NotificationPermission = 'default' | 'granted' | 'denied';

export interface PushNotificationOptions {
  body?: string;
  icon?: string;
  badge?: string;
  tag?: string;
  requireInteraction?: boolean;
  silent?: boolean;
}

export function usePushNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default',
  );

  // Sync permission state if it changes externally
  useEffect(() => {
    if (typeof Notification === 'undefined') return;
    setPermission(Notification.permission);
  }, []);

  const isSupported = typeof Notification !== 'undefined';

  /** Ask user for browser notification permission */
  const requestPermission = useCallback(async (): Promise<NotificationPermission> => {
    if (!isSupported) return 'denied';
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  }, [isSupported]);

  /** Send a native browser notification immediately */
  const sendNotification = useCallback(
    (title: string, options: PushNotificationOptions = {}): Notification | null => {
      if (!isSupported || Notification.permission !== 'granted') return null;

      const notif = new Notification(title, {
        icon: '/icon-192.svg',
        badge: '/icon-192.svg',
        ...options,
      });

      notif.onclick = () => {
        window.focus();
        notif.close();
      };

      return notif;
    },
    [isSupported],
  );

  /** Send a "habit reminder" notification for a specific habit */
  const sendHabitReminder = useCallback(
    (habitTitle: string) => {
      sendNotification('⏰ Habit Reminder', {
        body: `Don't forget: "${habitTitle}" – keep your streak alive!`,
        tag: `habit-${habitTitle}`,
        requireInteraction: false,
      });
    },
    [sendNotification],
  );

  /** Send a "streak at risk" notification */
  const sendStreakAlert = useCallback(
    (habitTitle: string, streak: number) => {
      sendNotification('🔥 Streak at Risk!', {
        body: `Your ${streak}-day streak for "${habitTitle}" will break if you don't complete it today.`,
        tag: `streak-${habitTitle}`,
        requireInteraction: true,
      });
    },
    [sendNotification],
  );

  /** Send a "daily summary" notification */
  const sendDailySummary = useCallback(
    (completed: number, total: number) => {
      const msg =
        completed === total
          ? `🎉 Amazing! You completed all ${total} habits today!`
          : `You've done ${completed}/${total} habits today. Keep going!`;

      sendNotification('📊 Daily Summary', {
        body: msg,
        tag: 'daily-summary',
      });
    },
    [sendNotification],
  );

  return {
    isSupported,
    permission,
    requestPermission,
    sendNotification,
    sendHabitReminder,
    sendStreakAlert,
    sendDailySummary,
  };
}
