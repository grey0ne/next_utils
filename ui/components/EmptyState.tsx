import { cn } from '@/next_utils/ui/cn';

export function EmptyState({ icon, title, description, action, className }: {
    icon?: React.ReactNode,
    title: React.ReactNode,
    description?: React.ReactNode,
    action?: React.ReactNode,
    className?: string,
}) {
    return (
        <div className={cn('flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center', className)}>
            {icon && (
                <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground [&_svg]:size-6">{icon}</div>
            )}
            <div className="space-y-1">
                <p className="font-medium">{title}</p>
                {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
            </div>
            {action}
        </div>
    );
}
