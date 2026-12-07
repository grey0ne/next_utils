import { cn } from '@/next_utils/ui/cn';

export function PageHeader({ title, description, actions, back, className }: {
    title: React.ReactNode,
    description?: React.ReactNode,
    actions?: React.ReactNode,
    back?: React.ReactNode,
    className?: string,
}) {
    return (
        <div className={cn('mb-6 space-y-3', className)}>
            {back}
            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
                <div className="min-w-0 space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{title}</h1>
                    {description && <p className="text-muted-foreground">{description}</p>}
                </div>
                {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
            </div>
        </div>
    );
}

export function Container({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={cn('mx-auto w-full max-w-6xl px-4 sm:px-6', className)} {...props} />;
}

export function Separator({ className }: { className?: string }) {
    return <hr className={cn('border-0 border-t', className)} />;
}

export function SectionHeader({ title, hint, action, className }: {
    title: React.ReactNode, hint?: React.ReactNode, action?: React.ReactNode, className?: string,
}) {
    return (
        <div className={cn('flex flex-wrap items-end justify-between gap-3', className)}>
            <div className="space-y-1">
                <h2 className="text-lg font-semibold">{title}</h2>
                {hint && <p className="max-w-3xl text-sm text-muted-foreground">{hint}</p>}
            </div>
            {action}
        </div>
    );
}
