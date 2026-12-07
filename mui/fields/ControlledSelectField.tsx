import { Controller, Control } from "react-hook-form";
import { SxProps, Stack } from '@mui/material';
import { Option } from '@/next_utils/forms/types';
import { PostPath } from "@/next_utils/apiHelpers";
import { GenericModalFormButtonProps } from "@/next_utils/mui/forms/GenericModalFormButton";
import { AutocompleteElem } from '@/next_utils/mui/fields/AutocompleteElem';
import { SelectExtraButtons } from "@/next_utils/mui/fields/SelectExtraButtons";

type ControlledSelectFieldProps = {
    control: Control<any>,
    name: string,
    label: string,
    options: Option[]
    required?: boolean
    sx?: SxProps
    extraButtonProps?: GenericModalFormButtonProps<PostPath>[]
}

export function ControlledSelectField({
    control, name, label, options, required=false, sx, extraButtonProps
}: ControlledSelectFieldProps) {
    return (
        <Stack spacing={2} direction="row">
            <Controller
                name={ name }
                control={ control }
                rules={{ required: required }}
                shouldUnregister={ true }
                render={({ field: { onChange, value } }) => {
                    return (
                        <AutocompleteElem
                            onChange={onChange}
                            value={value}
                            options={options}
                            label={label}
                            sx={ { width: '400px', ...sx } }
                        />
                    )
                }}
            />
            <SelectExtraButtons extraButtonProps={extraButtonProps} />
        </Stack>
    )
}