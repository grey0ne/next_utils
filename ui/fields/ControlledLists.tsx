'use client'
import { Controller, useFieldArray, useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { Plus, Trash2 } from 'lucide-react';
import { ItemsPath, PostPath, RequestParams } from '@/next_utils/apiHelpers';
import { ModalFormButtonProps } from '@/next_utils/forms/types';
import { Button, IconButton } from '@/next_utils/ui/components/Button';
import { INPUT_CLASSES } from '@/next_utils/ui/fields/Field';
import { ComboboxField } from '@/next_utils/ui/fields/Select';
import { useApiOptions } from '@/next_utils/ui/fields/Controlled';
import { SelectExtraButtons } from '@/next_utils/ui/fields/SelectExtraButtons';
import { cn } from '@/next_utils/ui/cn';

function ListShell({ label, children, onAdd, extra }: {
    label: string,
    children: React.ReactNode,
    onAdd: () => void,
    extra?: React.ReactNode,
}) {
    const t = useTranslations('ui');
    return (
        <fieldset className="flex flex-col gap-2">
            <legend className="mb-1.5 text-sm font-medium">{label}</legend>
            {children}
            <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={onAdd}><Plus />{t('add')}</Button>
                {extra}
            </div>
        </fieldset>
    );
}

export function ControlledStringList({ name, label }: { name: string, label: string }) {
    const t = useTranslations('ui');
    const { control, register } = useFormContext();
    const { fields, append, remove } = useFieldArray({ control, name });
    return (
        <ListShell label={label} onAdd={() => append('')}>
            {fields.map((item, index) => (
                <div key={item.id} className="flex items-center gap-2">
                    <input {...register(`${name}.${index}`)} aria-label={`${label} ${index + 1}`} className={cn(INPUT_CLASSES, 'h-10')} />
                    <IconButton aria-label={t('remove')} onClick={() => remove(index)}><Trash2 /></IconButton>
                </div>
            ))}
        </ListShell>
    );
}

export function ControlledSelectListField<P extends ItemsPath>({
    name, label, dataUrl, dataUrlParams, optionLabelField, extraButtonProps,
}: {
    name: string,
    label: string,
    dataUrl: P,
    dataUrlParams: RequestParams<P, 'get'>,
    optionLabelField: string,
    extraButtonProps?: ModalFormButtonProps<PostPath>[],
}) {
    const t = useTranslations('ui');
    const { control } = useFormContext();
    const { fields, append, remove } = useFieldArray({ control, name });
    const options = useApiOptions(dataUrl, dataUrlParams, optionLabelField);
    return (
        <ListShell label={label} onAdd={() => append('')} extra={<SelectExtraButtons extraButtonProps={extraButtonProps} />}>
            {fields.map((item, index) => (
                <div key={item.id} className="flex items-center gap-2">
                    <Controller
                        name={`${name}.${index}`}
                        control={control}
                        render={({ field: { onChange, value } }) => (
                            <ComboboxField value={value} onChange={onChange} options={options} className="flex-1" />
                        )}
                    />
                    <IconButton aria-label={t('remove')} onClick={() => remove(index)}><Trash2 /></IconButton>
                </div>
            ))}
        </ListShell>
    );
}
