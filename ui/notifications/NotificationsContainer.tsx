'use client';
import { useEffect } from 'react';
import { CircleAlert, X } from 'lucide-react';
import { useNotifications } from '@/next_utils/notifications/NotificationsContext';

const NOTIFICATION_TIMEOUT = 10000;

export function NotificationsContainer() {
    const { notifications, hideNotification } = useNotifications();

    useEffect(() => {
        const timers = notifications.map(notification => setTimeout(
            () => hideNotification(notification.id),
            Math.max(0, notification.timestamp + NOTIFICATION_TIMEOUT - Date.now()),
        ));
        return () => timers.forEach(timer => clearTimeout(timer));
    }, [notifications, hideNotification]);

    return (
        <div
            aria-live="assertive"
            className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[24rem]"
        >
            {notifications.map((notification) => (
                <div
                    key={notification.id}
                    role="alert"
                    className="pointer-events-auto flex items-start gap-3 rounded-xl border bg-popover p-4 text-sm text-popover-foreground shadow-popover transition-[opacity,translate] duration-300 ease-out starting:translate-y-3 starting:opacity-0"
                >
                    <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" />
                    <p className="min-w-0 flex-1 break-words">{notification.message}</p>
                    <button
                        type="button"
                        aria-label="Close"
                        onClick={() => hideNotification(notification.id)}
                        className="-m-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                        <X className="size-4" />
                    </button>
                </div>
            ))}
        </div>
    );
}
