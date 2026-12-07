'use client';
import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { apiPost } from '@/next_utils/apiClient';
import { useFormatApiError } from '@/next_utils/apiErrors';
import { PostPath } from '@/next_utils/apiHelpers';
import { GenericModalFormProps } from '@/next_utils/forms/types';
import { useNotifications } from '@/next_utils/notifications/NotificationsContext';
import { Button } from '@/next_utils/ui/components/Button';
import { ModalForm, ModalSize } from '@/next_utils/ui/components/Modal';
import { FormFields } from '@/next_utils/ui/forms/GenericFormFields';

export function GenericModalForm<P extends PostPath>(props: GenericModalFormProps<P> & { description?: React.ReactNode }) {
    const { formSchema, initialData, submitUrl, submitUrlParams, title, description, onClose, onSuccess, fullscreenBreakpoint, maxWidth } = props;
    const t = useTranslations('generic_modal_form');
    const { showNotification } = useNotifications();
    const formatApiError = useFormatApiError();
    const formMethods = useForm<any>({ defaultValues: initialData });
    const [open, setOpen] = useState(true);

    const onSubmit = async (data: any) => {
        const responseData = await apiPost(submitUrl, data, submitUrlParams);
        if (responseData.status === 200) {
            onSuccess?.(data, responseData);
            setOpen(false);
        } else {
            showNotification(formatApiError(responseData.errors[0], responseData.status));
        }
    };

    const isSubmitting = formMethods.formState.isSubmitting;

    return (
        <FormProvider {...formMethods}>
            <ModalForm
                open={open}
                onClose={() => setOpen(false)}
                onClosed={onClose}
                title={title}
                description={description}
                size={(maxWidth || 'sm') as ModalSize}
                sheetBreakpoint={fullscreenBreakpoint === undefined ? 'sm' : fullscreenBreakpoint}
                dismissible={!isSubmitting}
                onSubmit={formMethods.handleSubmit(onSubmit)}
                footer={(
                    <>
                        <Button variant="outline" onClick={() => setOpen(false)} disabled={isSubmitting}>{t('cancel')}</Button>
                        <Button type="submit" loading={isSubmitting}>{isSubmitting ? t('submitting') : t('submit')}</Button>
                    </>
                )}
            >
                <FormFields fields={formSchema.fields} />
            </ModalForm>
        </FormProvider>
    );
}
