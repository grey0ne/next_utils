'use client'
import { Dialog } from '@base-ui/react/dialog';
import { Menu } from '@base-ui/react/menu';
import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import { X } from 'lucide-react';
import { cn } from '@/next_utils/ui/cn';

export function Sheet({ open, onClose, title, side = 'right', children, className }: {
    open: boolean,
    onClose: () => void,
    title?: React.ReactNode,
    side?: 'left' | 'right',
    children: React.ReactNode,
    className?: string,
}) {
    return (
        <Dialog.Root open={open} onOpenChange={(nextOpen) => { if (!nextOpen) { onClose(); } }}>
            <Dialog.Portal>
                <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
                <Dialog.Popup
                    className={cn(
                        'fixed inset-y-0 z-50 flex w-80 max-w-[calc(100vw-3rem)] flex-col bg-popover text-popover-foreground shadow-popover outline-none',
                        'transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
                        side === 'right'
                            ? 'right-0 border-l data-starting-style:translate-x-full data-ending-style:translate-x-full'
                            : 'left-0 border-r data-starting-style:-translate-x-full data-ending-style:-translate-x-full',
                        className,
                    )}
                >
                    <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4">
                        <Dialog.Title className="truncate font-semibold">{title}</Dialog.Title>
                        <Dialog.Close
                            aria-label="Close"
                            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none"
                        >
                            <X className="size-5" />
                        </Dialog.Close>
                    </div>
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">{children}</div>
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
}

const POPUP = 'origin-[var(--transform-origin)] rounded-xl border bg-popover p-1 text-popover-foreground shadow-popover outline-none ' +
    'transition-[scale,opacity] duration-150 ease-out data-starting-style:scale-95 data-starting-style:opacity-0 ' +
    'data-ending-style:scale-95 data-ending-style:opacity-0';

const MENU_ITEM = 'flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-sm outline-none select-none ' +
    'data-highlighted:bg-accent data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:size-4 [&_svg]:text-muted-foreground';

export function DropdownMenu({ trigger, children, align = 'end', className }: {
    trigger: React.ReactElement,
    children: React.ReactNode,
    align?: 'start' | 'center' | 'end',
    className?: string,
}) {
    return (
        <Menu.Root>
            <Menu.Trigger render={trigger} />
            <Menu.Portal>
                <Menu.Positioner className="z-50 outline-none" sideOffset={6} align={align}>
                    <Menu.Popup className={cn(POPUP, 'min-w-48', className)}>{children}</Menu.Popup>
                </Menu.Positioner>
            </Menu.Portal>
        </Menu.Root>
    );
}

export function DropdownMenuItem({ className, tone, ...props }: React.ComponentProps<typeof Menu.Item> & { tone?: 'danger' }) {
    return (
        <Menu.Item
            className={cn(MENU_ITEM, tone === 'danger' && 'text-danger [&_svg]:text-danger', className as string)}
            {...props}
        />
    );
}

export function DropdownMenuLinkItem({ className, ...props }: React.ComponentProps<typeof Menu.LinkItem>) {
    return <Menu.LinkItem className={cn(MENU_ITEM, className as string)} {...props} />;
}

export function DropdownMenuSeparator() {
    return <Menu.Separator className="mx-1 my-1 h-px bg-border" />;
}

export function DropdownMenuLabel({ children }: { children: React.ReactNode }) {
    return <div className="px-2.5 pt-2 pb-1 text-xs font-medium text-muted-foreground">{children}</div>;
}

export function Tooltip({ content, children, side = 'top' }: {
    content: React.ReactNode,
    children: React.ReactElement,
    side?: 'top' | 'bottom' | 'left' | 'right',
}) {
    return (
        <BaseTooltip.Root>
            <BaseTooltip.Trigger render={children} />
            <BaseTooltip.Portal>
                <BaseTooltip.Positioner side={side} sideOffset={6} className="z-[70]">
                    <BaseTooltip.Popup className="origin-[var(--transform-origin)] rounded-md bg-foreground px-2 py-1 text-xs text-background shadow-popover transition-[scale,opacity] duration-100 data-ending-style:scale-95 data-ending-style:opacity-0 data-instant:transition-none data-starting-style:scale-95 data-starting-style:opacity-0">
                        {content}
                    </BaseTooltip.Popup>
                </BaseTooltip.Positioner>
            </BaseTooltip.Portal>
        </BaseTooltip.Root>
    );
}

export function TooltipProvider({ children }: { children: React.ReactNode }) {
    return <BaseTooltip.Provider delay={300}>{children}</BaseTooltip.Provider>;
}

export type TabItem<T extends string> = { value: T, label: React.ReactNode, count?: number };

export function Tabs<T extends string>({ value, onChange, items, className }: {
    value: T,
    onChange: (value: T) => void,
    items: TabItem<T>[],
    className?: string,
}) {
    return (
        <BaseTabs.Root value={value} onValueChange={(nextValue) => onChange(nextValue as T)} className={className}>
            <BaseTabs.List className="relative z-0 inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-muted p-1">
                {items.map((item) => (
                    <BaseTabs.Tab
                        key={item.value}
                        value={item.value}
                        className="flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none select-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 data-active:text-foreground"
                    >
                        {item.label}
                        {item.count !== undefined && (
                            <span className="rounded-full bg-background/80 px-1.5 text-xs tabular-nums">{item.count}</span>
                        )}
                    </BaseTabs.Tab>
                ))}
                <BaseTabs.Indicator className="absolute top-1/2 left-0 -z-10 h-8 w-(--active-tab-width) translate-x-(--active-tab-left) -translate-y-1/2 rounded-md bg-card shadow-card transition-[translate,width] duration-200 ease-out" />
            </BaseTabs.List>
        </BaseTabs.Root>
    );
}
