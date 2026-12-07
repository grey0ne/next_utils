'use client'
import { FormFieldSchema, FormFieldType } from '@/next_utils/forms/types';
import {
    ControlledCheckBox, ControlledDynamicSelectField, ControlledSelectField, ControlledTextField,
} from '@/next_utils/ui/fields/Controlled';
import { ControlledSelectListField, ControlledStringList } from '@/next_utils/ui/fields/ControlledLists';
import { ControlledBase64FileField } from '@/next_utils/ui/fields/ControlledBase64FileField';
import { ControlledLocalizedTextField } from '@/next_utils/ui/fields/ControlledLocalizedTextField';

function FormField({ field }: { field: FormFieldSchema }) {
    const base = { name: field.name, label: field.label, required: field.required };
    switch (field.fieldType) {
    case FormFieldType.TEXT_FIELD:
        return <ControlledTextField {...base} rows={field.rows || 1} />;
    case FormFieldType.LOCALIZED_TEXT_FIELD:
        return <ControlledLocalizedTextField {...base} rows={field.rows || 1} translate={field.enableTranslate} />;
    case FormFieldType.INTEGER_FIELD:
        return <ControlledTextField {...base} type="number" />;
    case FormFieldType.CHECKBOX_FIELD:
        return <ControlledCheckBox {...base} />;
    case FormFieldType.SELECT_FIELD:
        return <ControlledSelectField {...base} options={field.options} extraButtonProps={field.extraButtonProps} />;
    case FormFieldType.DYNAMIC_SELECT_FIELD:
        return (
            <ControlledDynamicSelectField
                {...base}
                dataUrl={field.dataUrl}
                dataUrlParams={field.dataUrlParams}
                optionLabelField={field.optionLabelField}
                multiple={field.multiple}
                extraButtonProps={field.extraButtonProps}
            />
        );
    case FormFieldType.SELECT_LIST_FIELD:
        return (
            <ControlledSelectListField
                name={field.name}
                label={field.label}
                dataUrl={field.dataUrl}
                dataUrlParams={field.dataUrlParams}
                optionLabelField={field.optionLabelField}
                extraButtonProps={field.extraButtonProps}
            />
        );
    case FormFieldType.TEXT_LIST_FIELD:
        return <ControlledStringList name={field.name} label={field.label} />;
    case FormFieldType.BASE64_FILE_FIELD:
        return <ControlledBase64FileField name={field.name} label={field.label} acceptedFileTypes={field.acceptedFileTypes} />;
    }
}

export function FormFields({ fields }: { fields: FormFieldSchema[] }) {
    return (
        <div className="flex flex-col gap-4">
            {fields.map((field) => <FormField key={field.name} field={field} />)}
        </div>
    );
}
