'use client'
import { useState } from 'react'
import { StyledModal } from '@/next_utils/mui/modal/StyledModal'
import { Typography, Stack, Button } from '@mui/material'
import { TelegramLogin } from '@/next_utils/login/TelegramLogin'
import { YandexLogin } from '@/next_utils/login/YandexLogin'
import { AuthProviderParams, AuthProviderType } from '@/next_utils/login/types'
import { socialAuthLogin } from '@/next_utils/login/socialAuthLogin'
import { useTranslations } from 'next-intl';

type LoginModalProps = {
    onClose?: () => void;
    modalTitle?: string;
    enabledProviders?: AuthProviderParams[];
}

export function LoginModal({ onClose, modalTitle, enabledProviders = [] }: LoginModalProps) {
    const t = useTranslations('LoginModal');
    const buttonElems = [];
    for (const provider of enabledProviders) {
        if (provider.providerType === AuthProviderType.TELEGRAM) {
            buttonElems.push(<TelegramLogin {...provider} key={provider.providerType}/>)
        }
        if (provider.providerType === AuthProviderType.YANDEX_JS) {
            buttonElems.push(<YandexLogin {...provider} key={provider.providerType}/>)
        }
        if (provider.providerType === AuthProviderType.YANDEX_REDIRECT) {
            buttonElems.push(
                <Button variant="contained" color="primary" key={provider.providerType} onClick={() => socialAuthLogin('yandex-oauth2')}>
                    { t('login_yandex_caption')}
                </Button>
            )
        }
        if (provider.providerType === AuthProviderType.GREYID) {
            buttonElems.push(
                <Button variant="contained" color="primary" key={provider.providerType} onClick={() => socialAuthLogin('greyid')}>
                    { t('login_greyid_caption') }
                </Button>
            )
        }
    }
    return (
        <StyledModal onClose={onClose} maxWidth="sm" fullscreenBreakpoint={false}>
            <Stack spacing={2} sx={{ p: 2, alignItems: "center" }}>
                <Typography variant="h6">{ modalTitle || t('login_modal_header') }</Typography>
                { buttonElems }
            </Stack>
        </StyledModal>
    )
}

const DefaultButtonComponent = ({ onClick, buttonText }: { onClick: () => void, buttonText: string }) => {
    return <Typography variant="body1" onClick={onClick} sx={{ cursor: 'pointer' }}>{buttonText}</Typography>
}

type LoginModalButtonProps = LoginModalProps & {
    buttonComponent?: React.ComponentType<{ onClick: () => void }>;
    buttonText?: string;
}

export function LoginModalButton({
    modalTitle, buttonComponent: ButtonComponent, enabledProviders = [], buttonText
}: LoginModalButtonProps) {
    const t = useTranslations('LoginModal');
    const [showModal, setShowModal] = useState(false)
    const authEnabled = enabledProviders && enabledProviders.length > 0;
    if (!authEnabled) {
        return null;
    }
    const clickHandler = () => { setShowModal(true) }
    const buttonElement = ButtonComponent
        ? <ButtonComponent onClick={clickHandler} />
        : <DefaultButtonComponent onClick={clickHandler} buttonText={buttonText || t('login_modal_button_text')} />
    return (
        <>
            { buttonElement }
            { showModal && <LoginModal onClose={() => setShowModal(false)} enabledProviders={enabledProviders} modalTitle={modalTitle} /> }
        </>
    )
}