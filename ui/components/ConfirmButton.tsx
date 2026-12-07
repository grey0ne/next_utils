'use client'
import { useState } from 'react';
import { Button, ButtonProps } from '@/next_utils/ui/components/Button';
import { ConfirmDialog, ConfirmDialogProps } from '@/next_utils/ui/components/ConfirmDialog';

type ConfirmButtonProps = Omit<ButtonProps, 'onClick'> & Pick<ConfirmDialogProps, 'onConfirm'> & {
    confirmText: string;
    confirmTitle?: string;
    confirmLabel?: string;
};

export function ConfirmButton({
    confirmText, confirmTitle, confirmLabel, onConfirm, variant, children, ...buttonProps
}: ConfirmButtonProps) {
    const [open, setOpen] = useState(false);
    const danger = variant === 'danger' || variant === 'danger-soft';
    return (
        <>
            <Button {...buttonProps} variant={variant} onClick={() => setOpen(true)}>{children}</Button>
            {open && (
                <ConfirmDialog
                    text={confirmText}
                    title={confirmTitle}
                    confirmLabel={confirmLabel || (typeof children === 'string' ? children : undefined)}
                    tone={danger ? 'danger' : 'primary'}
                    onConfirm={onConfirm}
                    onClose={() => setOpen(false)}
                />
            )}
        </>
    );
}
