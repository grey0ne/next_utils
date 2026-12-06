
export interface TelegramLoginProps {
    botUsername: string;
    onSuccess?: (data: any) => void;
}

export interface YandexLoginProps {
    domain: string;
    onSuccess?: (data: any) => void;
    clientId?: string;
};


export enum AuthProviderType {
    YANDEX_JS = 'yandex_js',
    YANDEX_REDIRECT = 'yandex_redirect',
    TELEGRAM = 'telegram',
    // Greyone ID (https://id.grey.one): the backend posts /login/greyid/ and completes at /complete/greyid/
    GREYID = 'greyid',
}

export interface YandexLoginParams extends YandexLoginProps {
    providerType: AuthProviderType.YANDEX_JS;
}
export interface TelegramLoginParams extends TelegramLoginProps {
    providerType: AuthProviderType.TELEGRAM;
}
export interface YandexRedirectLoginParams {
    providerType: AuthProviderType.YANDEX_REDIRECT;
}

export interface GreyIDLoginParams {
    providerType: AuthProviderType.GREYID;
}

export type AuthProviderParams = YandexLoginParams | TelegramLoginParams | YandexRedirectLoginParams | GreyIDLoginParams;

