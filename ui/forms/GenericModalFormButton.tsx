'use client'
import { useState } from 'react';
import { PostPath } from '@/next_utils/apiHelpers';
import { ModalFormButtonProps } from '@/next_utils/forms/types';
import { Button, ButtonSize, ButtonVariant, legacyButtonProps } from '@/next_utils/ui/components/Button';
import { GenericModalForm } from '@/next_utils/ui/forms/GenericModalForm';

export interface GenericModalFormButtonProps<P extends PostPath> extends ModalFormButtonProps<P> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    icon?: React.ReactNode;
    className?: string;
    description?: React.ReactNode;
}

export function GenericModalFormButton<P extends PostPath>(props: GenericModalFormButtonProps<P>) {
    const {
        buttonTitle, buttonColor, buttonVariant, buttonSize, variant, size, icon, className, onClose, ...modalFormProps
    } = props;
    const [showModal, setShowModal] = useState(false);
    const legacy = legacyButtonProps(buttonColor, buttonVariant, buttonSize);
    return (
        <>
            <Button variant={variant || legacy.variant} size={size || legacy.size} className={className} onClick={() => setShowModal(true)}>
                {icon}
                {buttonTitle}
            </Button>
            {showModal && (
                <GenericModalForm
                    {...modalFormProps}
                    onClose={() => { setShowModal(false); onClose?.(); }}
                />
            )}
        </>
    );
}
