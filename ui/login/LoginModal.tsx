'use client';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { LogIn } from 'lucide-react';
import { AuthProviderParams, AuthProviderType } from '@/next_utils/login/types';
import { socialAuthLogin } from '@/next_utils/login/socialAuthLogin';
import { TelegramLogin } from '@/next_utils/login/TelegramLogin';
import { YandexLogin } from '@/next_utils/login/YandexLogin';
import { Button, ButtonSize, ButtonVariant } from '@/next_utils/ui/components/Button';
import { Modal } from '@/next_utils/ui/components/Modal';

export function LoginProviderButtons({ providers }: { providers: AuthProviderParams[] }) {
    const t = useTranslations('LoginModal');
    return (
        <div className="flex flex-col items-stretch gap-3">
            {providers.map((provider) => {
                switch (provider.providerType) {
                case AuthProviderType.TELEGRAM:
                    return <div key={provider.providerType} className="flex justify-center"><TelegramLogin {...provider} /></div>;
                case AuthProviderType.YANDEX_JS:
                    return <YandexLogin key={provider.providerType} {...provider} />;
                case AuthProviderType.YANDEX_REDIRECT:
                    return (
                        <Button key={provider.providerType} size="lg" onClick={() => socialAuthLogin('yandex-oauth2')}>
                            {t('login_yandex_caption')}
                        </Button>
                    );
                case AuthProviderType.GREYID:
                    return (
                        <Button key={provider.providerType} size="lg" onClick={() => socialAuthLogin('greyid')}>
                            {t('login_greyid_caption')}
                        </Button>
                    );
                }
            })}
        </div>
    );
}

export function LoginModal({ open = true, onClose, onClosed, modalTitle, enabledProviders }: {
    open?: boolean,
    onClose: () => void,
    onClosed?: () => void,
    modalTitle?: string,
    enabledProviders: AuthProviderParams[],
}) {
    const t = useTranslations('LoginModal');
    return (
        <Modal
            open={open}
            onClose={onClose}
            onClosed={onClosed}
            title={modalTitle || t('login_modal_header')}
            size="xs"
            sheetBreakpoint={false}
        >
            <div className="pb-3"><LoginProviderButtons providers={enabledProviders} /></div>
        </Modal>
    );
}

export function LoginModalButton({ enabledProviders, modalTitle, buttonText, variant = 'primary', size = 'sm', className }: {
    enabledProviders: AuthProviderParams[],
    modalTitle?: string,
    buttonText?: string,
    variant?: ButtonVariant,
    size?: ButtonSize,
    className?: string,
}) {
    const t = useTranslations('LoginModal');
    const [mounted, setMounted] = useState(false);
    const [open, setOpen] = useState(false);
    if (enabledProviders.length === 0) {
        return null;
    }
    return (
        <>
            <Button variant={variant} size={size} className={className} onClick={() => { setMounted(true); setOpen(true); }}>
                <LogIn />{buttonText || t('login_modal_button_text')}
            </Button>
            {mounted && (
                <LoginModal
                    open={open}
                    onClose={() => setOpen(false)}
                    onClosed={() => setMounted(false)}
                    modalTitle={modalTitle}
                    enabledProviders={enabledProviders}
                />
            )}
        </>
    );
}
