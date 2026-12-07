import { cn } from '@/next_utils/ui/cn';

/** Data table in a bordered card that scrolls horizontally on narrow screens */
export function Table({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn('overflow-x-auto rounded-xl border bg-card shadow-card', className)}>
            <table className="w-full border-collapse text-sm">{children}</table>
        </div>
    );
}

export function THead({ children }: { children: React.ReactNode }) {
    return <thead className="bg-muted/60 text-left text-xs font-medium text-muted-foreground">{children}</thead>;
}

export function TBody({ children }: { children: React.ReactNode }) {
    return <tbody className="divide-y">{children}</tbody>;
}

export function Tr({ children, className, onClick, selected }: {
    children: React.ReactNode,
    className?: string,
    onClick?: () => void,
    selected?: boolean,
}) {
    return (
        <tr
            onClick={onClick}
            className={cn(onClick && 'cursor-pointer hover:bg-accent/60', selected && 'bg-primary-soft/60', className)}
        >
            {children}
        </tr>
    );
}

export function Th({ children, className }: { children?: React.ReactNode, className?: string }) {
    return <th className={cn('px-3 py-2.5 font-medium whitespace-nowrap', className)}>{children}</th>;
}

export function Td({ children, className, colSpan }: { children?: React.ReactNode, className?: string, colSpan?: number }) {
    return <td colSpan={colSpan} className={cn('px-3 py-2.5 align-top', className)}>{children}</td>;
}

export function EmptyRow({ colSpan, children }: { colSpan: number, children: React.ReactNode }) {
    return (
        <tr>
            <td colSpan={colSpan} className="px-3 py-6 text-center text-muted-foreground">{children}</td>
        </tr>
    );
}
