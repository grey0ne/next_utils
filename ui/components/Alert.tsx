import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { cn } from '@/next_utils/ui/cn';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

const TONES: Record<AlertTone, { className: string, icon: React.ComponentType<{ className?: string }> }> = {
    info: { className: 'bg-info-soft text-info-soft-foreground', icon: Info },
    success: { className: 'bg-success-soft text-success-soft-foreground', icon: CircleCheck },
    warning: { className: 'bg-warning-soft text-warning-soft-foreground', icon: TriangleAlert },
    danger: { className: 'bg-danger-soft text-danger-soft-foreground', icon: CircleAlert },
};

export function Alert({ tone = 'info', title, children, action, className }: {
    tone?: AlertTone,
    title?: React.ReactNode,
    children?: React.ReactNode,
    action?: React.ReactNode,
    className?: string,
}) {
    const { className: toneClass, icon: Icon } = TONES[tone];
    return (
        <div role={tone === 'danger' ? 'alert' : 'status'} className={cn('flex gap-3 rounded-lg px-4 py-3 text-sm', toneClass, className)}>
            <Icon className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0 flex-1 space-y-1">
                {title && <p className="font-semibold">{title}</p>}
                {children && <div className="text-current/90">{children}</div>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}
