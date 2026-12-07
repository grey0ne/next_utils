'use client';
import { useForm, FormProvider } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { GenericFormProps } from '@/next_utils/forms/types';
import { Button } from '@/next_utils/ui/components/Button';
import { FormFields } from '@/next_utils/ui/forms/GenericFormFields';

export function GenericForm({ formSchema, initialData, onSuccess, buttonTitle }: GenericFormProps) {
    const t = useTranslations('generic_modal_form');
    const formMethods = useForm<any>({ defaultValues: initialData });
    return (
        <FormProvider {...formMethods}>
            <form onSubmit={formMethods.handleSubmit(async (data) => onSuccess?.(data))} className="flex flex-col gap-5" noValidate>
                <FormFields fields={formSchema.fields} />
                <div className="flex justify-end">
                    <Button type="submit" loading={formMethods.formState.isSubmitting}>{buttonTitle || t('submit')}</Button>
                </div>
            </form>
        </FormProvider>
    );
}
