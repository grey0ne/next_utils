import { Box, Stack, FormHelperText } from '@mui/material';

import { ControlledTextField } from '@/next_utils/mui/fields/ControlledTextField';
import { ControlledLocalizedTextField } from '@/next_utils/mui/fields/ControlledLocalizedTextField';
import { ControlledDynamicSelectField } from '@/next_utils/mui/fields/ControlledDynamicSelectField';
import { ControlledSelectField } from '@/next_utils/mui/fields/ControlledSelectField';
import { ControlledStringList } from '@/next_utils/mui/fields/ControlledStringList';
import { ControlledBase64FileField } from '@/next_utils/mui/fields/ControlledBase64FileField';
import { ControlledCheckBox } from '@/next_utils/mui/fields/ControlledCheckBox';
import { ControlledSelectListField } from '@/next_utils/mui/fields/ControlledSelectListField';
import { FormFieldSchema, FormFieldType } from '@/next_utils/forms/types';
import { useFormContext } from 'react-hook-form';

type FieldsProps = {
    fields: FormFieldSchema[];
}


export function FormFields(props: FieldsProps) {
    const { control, formState } = useFormContext();
    const { fields } = props;
    const fieldElements = fields.map((field) => {
        let resultElem;
        const baseFields = {control, name: field.name, label: field.label, required: field.required};
        if (field.fieldType === FormFieldType.TEXT_FIELD) {
            resultElem = <ControlledTextField {...baseFields} rows={field.rows || 1} />
        }
        if (field.fieldType === FormFieldType.LOCALIZED_TEXT_FIELD){
            resultElem = <ControlledLocalizedTextField {...baseFields} rows={field.rows || 1} translate={field.enableTranslate}/>
        }
        if (field.fieldType === FormFieldType.DYNAMIC_SELECT_FIELD) {
            resultElem = (
                <ControlledDynamicSelectField
                    {...baseFields}
                    dataUrl={field.dataUrl}
                    dataUrlParams={field.dataUrlParams}
                    optionLabelField={ field.optionLabelField}
                    multiple={field.multiple}
                    extraButtonProps={field.extraButtonProps}
                />
            );
        }
        if (field.fieldType === FormFieldType.SELECT_LIST_FIELD) {
            resultElem = (
                <ControlledSelectListField
                    {...baseFields}
                    dataUrl={field.dataUrl}
                    dataUrlParams={field.dataUrlParams}
                    optionLabelField={field.optionLabelField}
                    extraButtonProps={field.extraButtonProps}
                />
            );
        }
        if (field.fieldType === FormFieldType.SELECT_FIELD) {
            resultElem = (
                <ControlledSelectField
                    {...baseFields}
                    options={field.options}
                    extraButtonProps={field.extraButtonProps}
                />
            )
        }
        if (field.fieldType === FormFieldType.TEXT_LIST_FIELD) {
            resultElem = <ControlledStringList {...baseFields} />
        }
        if (field.fieldType === FormFieldType.BASE64_FILE_FIELD) {
            resultElem = <ControlledBase64FileField {...baseFields} acceptedFileTypes={field.acceptedFileTypes} />
        }
        if (field.fieldType === FormFieldType.INTEGER_FIELD) {
            resultElem = <ControlledTextField {...baseFields} type='number' />
        }
        if (field.fieldType === FormFieldType.CHECKBOX_FIELD) {
            resultElem = <ControlledCheckBox {...baseFields} />
        }
        return (
            <Box key={field.name}>
                {resultElem}
                {formState.errors[field.name] && (
                    <FormHelperText error>{formState.errors[field.name]?.message as string}</FormHelperText>
                )}
            </Box>
        )
    })
    return (
        <Stack spacing={2}>{ fieldElements }</Stack>
    )
}
