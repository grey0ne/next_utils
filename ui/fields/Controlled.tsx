'use client'
import { useMemo } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { useApi } from '@/next_utils/apiClient';
import { ItemsPath, PostPath, RequestParams } from '@/next_utils/apiHelpers';
import { ModalFormButtonProps, Option } from '@/next_utils/forms/types';
import { Input, Textarea } from '@/next_utils/ui/fields/Field';
import { Checkbox } from '@/next_utils/ui/fields/Checkbox';
import { ComboboxField, MultiComboboxField, Select } from '@/next_utils/ui/fields/Select';
import { SelectExtraButtons } from '@/next_utils/ui/fields/SelectExtraButtons';

export function useFieldError(name: string): string | undefined {
    const { getFieldState, formState } = useFormContext();
    const t = useTranslations('ui');
    const { error } = getFieldState(name, formState);
    if (!error) {
        return undefined;
    }
    return (error.message as string) || (error.type === 'required' ? t('required') : t('invalid'));
}

type BaseControlledProps = {
    name: string;
    label: string;
    required?: boolean;
    hint?: React.ReactNode;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
};

export function ControlledTextField({ name, label, required = false, rows = 1, type = 'text', hint, placeholder, disabled, className }: BaseControlledProps & {
    rows?: number;
    type?: React.HTMLInputTypeAttribute;
}) {
    const { register } = useFormContext();
    const error = useFieldError(name);
    const registration = register(name, { required });
    if (rows > 1) {
        return (
            <Textarea
                {...registration}
                label={label} required={required} rows={rows} hint={hint} error={error}
                placeholder={placeholder} disabled={disabled} containerClassName={className}
            />
        );
    }
    return (
        <Input
            {...registration}
            type={type} label={label} required={required} hint={hint} error={error}
            placeholder={placeholder} disabled={disabled} containerClassName={className}
            inputMode={type === 'number' ? 'numeric' : undefined}
        />
    );
}

export function ControlledDateField({ name, label, required = false, withTime = false, min, max, hint, disabled, className }: BaseControlledProps & {
    withTime?: boolean;
    min?: string;
    max?: string;
}) {
    const { register } = useFormContext();
    const error = useFieldError(name);
    return (
        <Input
            {...register(name, { required })}
            type={withTime ? 'datetime-local' : 'date'}
            label={label} required={required} hint={hint} error={error}
            min={min} max={max} disabled={disabled} containerClassName={className}
        />
    );
}

export function ControlledCheckBox({ name, label, hint, disabled, className }: BaseControlledProps) {
    const { control } = useFormContext();
    return (
        <Controller
            name={name}
            control={control}
            render={({ field: { onChange, value } }) => (
                <Checkbox checked={Boolean(value)} onChange={onChange} label={label} description={hint} disabled={disabled} className={className} />
            )}
        />
    );
}

type SelectControlledProps = BaseControlledProps & {
    options: Option[];
    extraButtonProps?: ModalFormButtonProps<PostPath>[];
    searchable?: boolean;
};

export function ControlledSelectField({
    name, label, options, required = false, extraButtonProps, searchable, hint, placeholder, disabled, className,
}: SelectControlledProps) {
    const { control } = useFormContext();
    const error = useFieldError(name);
    const useSearch = searchable ?? options.length > 8;
    return (
        <div className="flex items-end gap-2">
            <Controller
                name={name}
                control={control}
                rules={{ required }}
                shouldUnregister
                render={({ field: { onChange, value } }) => {
                    const props = {
                        value, onChange, options, label, required, hint, error, placeholder, disabled,
                        className: `flex-1 ${className || ''}`,
                    };
                    return useSearch ? <ComboboxField {...props} /> : <Select {...props} />;
                }}
            />
            <SelectExtraButtons extraButtonProps={extraButtonProps} />
        </div>
    );
}

export function ControlledMultipleSelectField({
    name, label, options, required = false, extraButtonProps, hint, placeholder, disabled, className,
}: SelectControlledProps) {
    const { control } = useFormContext();
    const error = useFieldError(name);
    return (
        <div className="flex items-end gap-2">
            <Controller
                name={name}
                control={control}
                rules={{ required }}
                shouldUnregister
                render={({ field: { onChange, value } }) => (
                    <MultiComboboxField
                        value={value || []} onChange={onChange} options={options} label={label} required={required}
                        hint={hint} error={error} placeholder={placeholder} disabled={disabled} className={`flex-1 ${className || ''}`}
                    />
                )}
            />
            <SelectExtraButtons extraButtonProps={extraButtonProps} />
        </div>
    );
}

export function useApiOptions<P extends ItemsPath>(dataUrl: P, dataUrlParams: RequestParams<P, 'get'>, optionLabelField: string): Option[] {
    const optionsData = useApi(dataUrl, dataUrlParams);
    return useMemo(() => {
        const items = ((optionsData?.data as { items?: unknown[] } | undefined)?.items || []) as Array<
            { [key: string | number]: any; id: number | string }
        >;
        return items.map((item) => ({ value: item.id, title: String(item[optionLabelField] ?? '') }));
    }, [optionsData, optionLabelField]);
}

export function ControlledDynamicSelectField<P extends ItemsPath>({
    dataUrl, dataUrlParams, optionLabelField, multiple = false, ...props
}: Omit<SelectControlledProps, 'options'> & {
    dataUrl: P;
    dataUrlParams: RequestParams<P, 'get'>;
    optionLabelField: string;
    multiple?: boolean;
}) {
    const options = useApiOptions(dataUrl, dataUrlParams, optionLabelField);
    if (multiple) {
        return <ControlledMultipleSelectField {...props} options={options} />;
    }
    return <ControlledSelectField {...props} options={options} searchable />;
}
