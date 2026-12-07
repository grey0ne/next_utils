'use client';
import { Check, Languages } from 'lucide-react';
import { Locale, useLocale, useTranslations } from 'next-intl';
import { AVAILABLE_LOCALES } from '@/next_utils/constants';
import { usePathname, useRouter } from '@/next_utils/i18n/navigation';
import { ENABLED_LOCALES } from '@/constants';
import { Button } from '@/next_utils/ui/components/Button';
import { DropdownMenu, DropdownMenuItem } from '@/next_utils/ui/components/Overlays';
import { cn } from '@/next_utils/ui/cn';

export const HEADER_LOCALES = AVAILABLE_LOCALES.filter((locale) => ENABLED_LOCALES.includes(locale.code));

export function useSwitchLocale(): (locale: Locale) => void {
    const router = useRouter();
    const pathname = usePathname();
    return (locale: Locale) => router.replace(`${pathname}${window.location.search}`, { locale });
}

export function LocaleSelector() {
    const t = useTranslations('ui');
    const locale = useLocale();
    const switchLocale = useSwitchLocale();
    const current = HEADER_LOCALES.find((item) => item.code === locale);
    if (HEADER_LOCALES.length < 2) {
        return null;
    }
    return (
        <DropdownMenu
            trigger={<Button variant="ghost" size="sm" aria-label={t('language')}><Languages />{current?.shortLabel}</Button>}
            className="min-w-40"
        >
            {HEADER_LOCALES.map((item) => (
                <DropdownMenuItem key={item.code} lang={item.code} onClick={() => switchLocale(item.code as Locale)}>
                    <span className="flex-1">{item.label}</span>
                    {item.code === locale && <Check className="text-primary!" />}
                </DropdownMenuItem>
            ))}
        </DropdownMenu>
    );
}

export function LocaleList({ onSelect }: { onSelect?: () => void }) {
    const t = useTranslations('ui');
    const locale = useLocale();
    const switchLocale = useSwitchLocale();
    if (HEADER_LOCALES.length < 2) {
        return null;
    }
    return (
        <div>
            <div className="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground">{t('language')}</div>
            {HEADER_LOCALES.map((item) => (
                <button
                    key={item.code}
                    type="button"
                    lang={item.code}
                    onClick={() => { onSelect?.(); switchLocale(item.code as Locale); }}
                    className={cn(
                        'flex h-11 w-full cursor-pointer items-center justify-between rounded-lg px-3 text-sm hover:bg-accent',
                        item.code === locale && 'font-medium',
                    )}
                >
                    {item.label}
                    {item.code === locale && <Check className="size-4 text-primary" />}
                </button>
            ))}
        </div>
    );
}
