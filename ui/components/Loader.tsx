'use client'
import { useTranslations } from 'next-intl';
import { Spinner } from '@/next_utils/ui/components/Spinner';

export function Loader({ isLoading }: { isLoading: boolean }) {
    const t = useTranslations('loader');
    if (!isLoading) {
        return null;
    }
    return (
        <div className="flex items-center justify-center gap-3 py-10 text-sm text-muted-foreground">
            <Spinner />
            <span>{t('loading')}</span>
        </div>
    );
}
