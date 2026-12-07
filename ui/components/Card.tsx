import { cn } from '@/next_utils/ui/cn';

type DivProps = React.HTMLAttributes<HTMLDivElement>;

export function Card({ className, interactive = false, ...props }: DivProps & { interactive?: boolean }) {
    return (
        <div
            className={cn(
                'rounded-xl border bg-card text-card-foreground shadow-card',
                interactive && 'transition-[border-color,box-shadow,transform] duration-150 hover:border-input hover:shadow-popover',
                className,
            )}
            {...props}
        />
    );
}

export function CardHeader({ className, title, description, action, children, ...props }: Omit<DivProps, 'title'> & {
    title?: React.ReactNode,
    description?: React.ReactNode,
    action?: React.ReactNode,
}) {
    return (
        <div className={cn('flex items-start gap-4 px-5 pt-5', className)} {...props}>
            <div className="min-w-0 flex-1 space-y-1">
                {title && <h3 className="text-base leading-6 font-semibold">{title}</h3>}
                {description && <p className="text-sm text-muted-foreground">{description}</p>}
                {children}
            </div>
            {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
        </div>
    );
}

export function CardContent({ className, ...props }: DivProps) {
    return <div className={cn('px-5 py-5 [div+&]:pt-4', className)} {...props} />;
}

export function CardFooter({ className, ...props }: DivProps) {
    return <div className={cn('flex flex-wrap items-center gap-2 border-t px-5 py-3', className)} {...props} />;
}
