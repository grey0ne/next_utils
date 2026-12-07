'use client'
import { PostPath } from "@/next_utils/apiHelpers";
import { ModalFormButtonProps } from "@/next_utils/forms/types"
import { GenericModalForm } from "@/next_utils/mui/forms/GenericModalForm";
import { useState } from "react";
import { Button, SxProps } from "@mui/material";

export interface GenericModalFormButtonProps<P extends PostPath> extends ModalFormButtonProps<P> {
    buttonSx?: SxProps;
}

export function GenericModalFormButton<P extends PostPath>(props: GenericModalFormButtonProps<P>) {
    const {
        buttonTitle, onClose, buttonColor='primary', buttonVariant='contained', buttonSize='medium', buttonSx,
        ...modalFormProps

    } = props;
    const [showModal, setShowModal] = useState(false);

    return (
        <>
            <Button 
                variant={buttonVariant}
                color={buttonColor}
                size={buttonSize}
                onClick={() => setShowModal(true)}
                sx={buttonSx}
            >
                { buttonTitle }
            </Button>
            { showModal && 
                <GenericModalForm
                    {...modalFormProps}
                    onClose={() => { setShowModal(false); onClose?.(); }}
                />
            }
        </>
    )
}