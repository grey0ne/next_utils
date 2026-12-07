import { PostPath } from "@/next_utils/apiHelpers";
import { GenericModalFormButtonProps, GenericModalFormButton } from "@/next_utils/mui/forms/GenericModalFormButton";

type SelectExtraButtonsProps = {
    extraButtonProps?: GenericModalFormButtonProps<PostPath>[];
}

export function SelectExtraButtons({ extraButtonProps }: SelectExtraButtonsProps) {
    const buttonData = extraButtonProps || []
    return (
        <>
            { buttonData.map((buttonProps) => <GenericModalFormButton key={buttonProps.title} {...buttonProps} />) }
        </>
    )
}