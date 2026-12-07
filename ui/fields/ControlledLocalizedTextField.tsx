'use client'
import { useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Locale, useLocale, useTranslations } from 'next-intl';
import { Languages } from 'lucide-react';
import { untypedApiRequest } from '@/next_utils/apiClient';
import { AVAILABLE_LOCALES } from '@/next_utils/constants';
import { BackendLocale, BackendLocalizedString } from '@/next_utils/types';
import { ENABLED_LOCALES } from '@/constants';
import { Button } from '@/next_utils/ui/components/Button';
import { Tabs } from '@/next_utils/ui/components/Overlays';
import { INPUT_CLASSES } from '@/next_utils/ui/fields/Field';
import { useFieldError } from '@/next_utils/ui/fields/Controlled';
import { cn } from '@/next_utils/ui/cn';

const SOURCE_LOCALE = 'ru';

export function ControlledLocalizedTextField({ name, label, required, rows = 1, translate = false }: {
    name: string,
    label: string,
    required?: boolean,
    rows?: number,
    translate?: boolean,
}) {
    const t = useTranslations('ui');
    const locale = useLocale();
    const { control, getValues, setValue } = useFormContext();
    const error = useFieldError(name);
    const [selectedLocale, setLocale] = useState<Locale>(locale);
    const [translating, setTranslating] = useState(false);

    const handleTranslate = async () => {
        setTranslating(true);
        const { data } = await untypedApiRequest('/api/translation/get_translation', 'POST', {
            locale: selectedLocale,
            text: getValues(name)?.[SOURCE_LOCALE] || '',
        });
        setTranslating(false);
        if (data) {
            setValue(name, { ...getValues(name), [selectedLocale]: data.translation });
        }
    };

    const tabs = AVAILABLE_LOCALES
        .filter((item) => ENABLED_LOCALES.includes(item.code))
        .map((item) => ({ value: item.code as string, label: item.shortLabel }));

    return (
        <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium">
                    {label}
                    {required && <span className="ml-0.5 text-danger" aria-hidden>*</span>}
                </span>
                <div className="flex items-center gap-2">
                    {translate && selectedLocale !== SOURCE_LOCALE && (
                        <Button variant="ghost" size="sm" onClick={handleTranslate} loading={translating}>
                            {!translating && <Languages />}{t('translate')}
                        </Button>
                    )}
                    <Tabs value={selectedLocale as string} onChange={(value) => setLocale(value as Locale)} items={tabs} />
                </div>
            </div>
            <Controller
                name={name}
                control={control}
                rules={{ required }}
                defaultValue={''}
                shouldUnregister
                render={({ field: { onChange, value } }: { field: { onChange: (value: BackendLocalizedString) => void, value: BackendLocalizedString } }) => {
                    const props = {
                        value: value?.[selectedLocale as BackendLocale] || '',
                        onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                            onChange({ ...value, [selectedLocale as BackendLocale]: event.target.value });
                        },
                        'aria-label': label,
                        'aria-invalid': error ? true : undefined,
                    };
                    return rows > 1
                        ? <textarea {...props} rows={rows} className={cn(INPUT_CLASSES, 'min-h-20 resize-y py-2')} />
                        : <input {...props} className={cn(INPUT_CLASSES, 'h-10')} />;
                }}
            />
            {error && <p className="text-xs text-danger">{error}</p>}
        </div>
    );
}
