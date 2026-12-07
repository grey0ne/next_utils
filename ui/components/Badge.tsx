import { cn } from '@/next_utils/ui/cn';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

const TONES: Record<BadgeTone, string> = {
    neutral: 'bg-muted text-muted-foreground',
    primary: 'bg-primary-soft text-primary-soft-foreground',
    success: 'bg-success-soft text-success-soft-foreground',
    warning: 'bg-warning-soft text-warning-soft-foreground',
    danger: 'bg-danger-soft text-danger-soft-foreground',
    info: 'bg-info-soft text-info-soft-foreground',
};

export function Badge({ tone = 'neutral', className, ...props }: React.HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
    return (
        <span
            className={cn(
                'inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-medium whitespace-nowrap [&_svg]:size-3.5',
                TONES[tone],
                className,
            )}
            {...props}
        />
    );
}

export function CountBadge({ count, className }: { count?: number | null, className?: string }) {
    if (!count) {
        return null;
    }
    return (
        <span className={cn(
            'inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-[11px] font-semibold text-danger-foreground tabular-nums',
            className,
        )}>
            {count > 99 ? '99+' : count}
        </span>
    );
}
