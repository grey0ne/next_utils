'use client'
import { useInView } from 'react-intersection-observer';
import { useTranslations } from 'next-intl';
import { usePaginatedApi } from '@/next_utils/apiClient';
import { Path, RequestPathParams, PaginatedResponseTypeItems, PaginatedResponseType } from '@/next_utils/apiHelpers';
import { Alert } from '@/next_utils/ui/components/Alert';
import { Spinner } from '@/next_utils/ui/components/Spinner';
import { cn } from '@/next_utils/ui/cn';

const DEFAULT_PER_PAGE = 20;

export function ControlledInfiniteList<ItemType>({ items, size, setSize, renderItems, error, isLoading, empty, className }: {
    items: ItemType[],
    size: number,
    setSize: (size: number) => void,
    renderItems: (items: ItemType[]) => React.ReactNode,
    error?: string,
    isLoading?: boolean,
    empty?: React.ReactNode,
    className?: string,
}) {
    const t = useTranslations('ui');
    const { ref } = useInView({
        onChange: (inView) => { if (inView) { setSize(size + 1); } },
        threshold: 0,
        skip: items.length === 0,
    });

    if (error) {
        return <Alert tone="danger" className="mt-4">{t('load_error')}</Alert>;
    }

    return (
        <div>
            {!isLoading && items.length === 0 && empty}
            <div className={cn('flex flex-col gap-3', className)}>{renderItems(items)}</div>
            <div ref={ref} className="h-5" />
            {isLoading && (
                <div className="flex justify-center py-4 text-muted-foreground"><Spinner /></div>
            )}
        </div>
    );
}

export function InfiniteList<P extends Path>({ url, pathParams, renderItems, perPage, initialData, empty, className }: {
    url: P,
    pathParams: RequestPathParams<P, 'get'> extends undefined ? Record<string, never> : RequestPathParams<P, 'get'>
    renderItems: (items: PaginatedResponseTypeItems<P, 'get'>) => React.ReactNode,
    perPage?: number,
    initialData?: PaginatedResponseType<P, 'get'>,
    empty?: React.ReactNode,
    className?: string,
}) {
    const { items, error, isLoading, size, setSize } = usePaginatedApi(
        url, initialData, { path: pathParams, query: { per_page: perPage || DEFAULT_PER_PAGE } }
    );
    return (
        <ControlledInfiniteList
            items={items}
            size={size}
            setSize={setSize}
            renderItems={renderItems}
            error={error}
            isLoading={isLoading}
            empty={empty}
            className={className}
        />
    );
}
