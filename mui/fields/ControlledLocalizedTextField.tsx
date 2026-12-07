import { Controller, useFormContext } from "react-hook-form";
import { TextField } from '@mui/material';
import { BackendLocalizedString, BackendLocale } from "@/next_utils/types";
import { Locale, useLocale } from "next-intl";
import { LocaleTabs } from "@/next_utils/mui/components/LocaleTabs";
import { useState } from "react";
import { AVAILABLE_LOCALES } from "@/next_utils/constants";
import { untypedApiRequest } from "@/next_utils/apiClient";

type ControlledLocalizedTextFieldProps = {
    name: string,
    label: string,
    required?: boolean
    width?: string
    rows?: number
    translate?: boolean
}

const SOURCE_LOCALE = 'ru';

export function ControlledLocalizedTextField({
    name, label, required, width='100%', rows=1, translate=false
}: ControlledLocalizedTextFieldProps) {
    const locale = useLocale();
    const { control, getValues, setValue } = useFormContext();
    const [selectedLocale, setLocale] = useState<Locale>(locale);

    const handleTranslate = async () => {
        const value = getValues(name)?.[SOURCE_LOCALE] || '';
        // UntypedApiRequest is used here to be compatible with projects without translation service
        const { data } = await untypedApiRequest('/api/translation/get_translation', 'POST', {
            locale: selectedLocale,
            text: value
        });
        if (data) {
            const newValues = { ...getValues(name) };
            newValues[selectedLocale as BackendLocale] = data.translation;
            setValue(name, newValues);
        }
    }
    const renderFields = ({ field: { onChange, value }}: {field: {onChange: any, value: BackendLocalizedString}}) => {
        const localeLabel = AVAILABLE_LOCALES.find(locale => locale.code === selectedLocale)?.shortLabel || selectedLocale;
        const fieldLabel = `${label} (${localeLabel})`;
        const onChangeLocale = (event: React.ChangeEvent<HTMLInputElement>) => {
            const newValues = { ...value };
            newValues[selectedLocale as BackendLocale] = event.target.value;
            onChange(newValues);
        }
        return (
            <TextField
                key={ selectedLocale }
                sx={{ width: width }}
                rows={ rows }
                multiline={ rows > 1 }
                value={ value?.[selectedLocale as BackendLocale] || '' } onChange={ onChangeLocale }
                label={ fieldLabel } required={ required }  variant="outlined"
            />
        )
    }

    const enableTranslate = translate && selectedLocale !== SOURCE_LOCALE;

    return (
        <>
            <LocaleTabs
                title={ label } selectedLocale={ selectedLocale } setLocale={ setLocale }
                translateHandler={ enableTranslate ? handleTranslate : undefined }
            />
            <Controller
                name={ name }
                control={ control }
                rules={{ required: required }}
                defaultValue={''}
                shouldUnregister={ true }
                render={ renderFields }
            />
        </>
    )
}
