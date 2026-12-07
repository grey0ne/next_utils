import { useMemo } from "react";
import { Control } from "react-hook-form";
import { ControlledSelectField } from "@/next_utils/mui/fields/ControlledSelectField";
import { ControlledMultipleSelectField } from "@/next_utils/mui/fields/ControlledMultipleSelectField";
import { ItemsPath, PostPath, RequestParams } from "@/next_utils/apiHelpers";
import { useApi } from "@/next_utils/apiClient";
import { SxProps } from "@mui/material";
import { GenericModalFormButtonProps } from "@/next_utils/mui/forms/GenericModalFormButton";


type ControlledDynamiSelectFieldProps <P extends ItemsPath> = {
    control: Control<any>,
    name: string,
    label: string,
    dataUrl: P,
    dataUrlParams: RequestParams<P, 'get'>
    optionLabelField: string,
    required?: boolean,
    multiple?: boolean
    sx?: SxProps
    extraButtonProps?: GenericModalFormButtonProps<PostPath>[]
}


export function ControlledDynamicSelectField <P extends ItemsPath>({
    control, name, label, dataUrl, dataUrlParams,
    optionLabelField,
    required = false, multiple = false, sx, extraButtonProps
}: ControlledDynamiSelectFieldProps<P>) {
    const optionsData = useApi(dataUrl, dataUrlParams);
    const options = useMemo(
        // ItemsPath is `never` in projects without list endpoints, so narrow the response explicitly.
        () => ((optionsData?.data as { items?: unknown[] } | undefined)?.items || []) as Array<
            { [key: string | number]: any; id: number | string }
        >,
        [optionsData]
    );

    const optionElems = useMemo(
        () => options.map(option => ({
            value: option.id,
            title: option[optionLabelField]
        })),
        [options, optionLabelField]
    );

    if (multiple) {
        return <ControlledMultipleSelectField
            control={control}
            name={name}
            label={label}
            options={optionElems}
            required={required}
            sx={sx}
            extraButtonProps={extraButtonProps}
        />
    }
    return (
        <ControlledSelectField
            control={control}
            name={name}
            label={label}
            options={optionElems}
            required={required}
            sx={sx}
            extraButtonProps={extraButtonProps}
        />
    )
}