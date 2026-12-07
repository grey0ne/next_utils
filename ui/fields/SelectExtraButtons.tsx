'use client'
import { PostPath } from '@/next_utils/apiHelpers';
import { ModalFormButtonProps } from '@/next_utils/forms/types';
import { GenericModalFormButton } from '@/next_utils/ui/forms/GenericModalFormButton';

export function SelectExtraButtons({ extraButtonProps }: { extraButtonProps?: ModalFormButtonProps<PostPath>[] }) {
    if (!extraButtonProps?.length) {
        return null;
    }
    return (
        <>
            {extraButtonProps.map((buttonProps) => (
                <GenericModalFormButton key={buttonProps.title} buttonVariant="outlined" {...buttonProps} />
            ))}
        </>
    );
}
