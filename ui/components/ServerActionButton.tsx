'use client'
import { useState } from 'react';
import { apiRequest } from '@/next_utils/apiClient';
import { useFormatApiError } from '@/next_utils/apiErrors';
import { PostPath, RequestParams } from '@/next_utils/apiHelpers';
import { useNotifications } from '@/next_utils/notifications/NotificationsContext';
import { Button, ButtonSize, ButtonVariant } from '@/next_utils/ui/components/Button';
import { ConfirmDialog } from '@/next_utils/ui/components/ConfirmDialog';

type ServerActionButtonProps<P extends PostPath> = {
    url: P;
    urlParams: RequestParams<P, 'post'>;
    title: string;
    icon?: React.ReactNode;
    onSuccess?: () => void;
    onError?: (error: string) => void;
    variant?: ButtonVariant;
    size?: ButtonSize;
    className?: string;
    confirmText?: string;
    confirmTitle?: string;
};

export function ServerActionButton<P extends PostPath>({
    url, urlParams, title, icon, onSuccess, onError, variant = 'primary', size, className, confirmText, confirmTitle,
}: ServerActionButtonProps<P>) {
    const [loading, setLoading] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const { showNotification } = useNotifications();
    const formatApiError = useFormatApiError();

    const handleAction = async () => {
        setLoading(true);
        const { errors, status } = await apiRequest(url, 'post', {}, urlParams);
        setLoading(false);
        if (errors.length > 0) {
            const errorMessage = formatApiError(errors[0], status);
            showNotification(errorMessage);
            onError?.(errorMessage);
        } else {
            onSuccess?.();
        }
    };

    return (
        <>
            <Button
                onClick={confirmText ? () => setConfirmOpen(true) : handleAction}
                loading={loading}
                variant={variant}
                size={size}
                className={className}
            >
                {!loading && icon}
                {title}
            </Button>
            {confirmOpen && confirmText && (
                <ConfirmDialog
                    text={confirmText}
                    title={confirmTitle}
                    confirmLabel={title}
                    tone={variant === 'danger' || variant === 'danger-soft' ? 'danger' : 'primary'}
                    onConfirm={handleAction}
                    onClose={() => setConfirmOpen(false)}
                />
            )}
        </>
    );
}
