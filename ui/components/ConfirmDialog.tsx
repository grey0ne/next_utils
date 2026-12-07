'use client'
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/next_utils/ui/components/Button';
import { Modal } from '@/next_utils/ui/components/Modal';

export type ConfirmTone = 'primary' | 'danger';

export type ConfirmDialogProps = {
    text: string;
    title?: string;
    confirmLabel?: string;
    tone?: ConfirmTone;
    onConfirm: () => void | Promise<void>;
    onClose: () => void;
};

export function ConfirmDialog({ text, title, confirmLabel, tone = 'primary', onConfirm, onClose }: ConfirmDialogProps) {
    const t = useTranslations('confirm_dialog');
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(true);

    const confirm = async () => {
        setLoading(true);
        try {
            await onConfirm();
        } finally {
            setLoading(false);
            setOpen(false);
        }
    };

    return (
        <Modal
            open={open}
            onClose={() => setOpen(false)}
            onClosed={onClose}
            title={title || t('title')}
            size="xs"
            sheetBreakpoint={false}
            dismissible={!loading}
            footer={(
                <>
                    <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>{t('cancel')}</Button>
                    <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={confirm} loading={loading} autoFocus>
                        {confirmLabel || t('confirm')}
                    </Button>
                </>
            )}
        >
            <p className="text-sm whitespace-pre-line text-muted-foreground">{text}</p>
        </Modal>
    );
}
