'use client'
import { Dialog } from '@base-ui/react/dialog';
import { X } from 'lucide-react';
import { cn } from '@/next_utils/ui/cn';

export type ModalSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type ModalBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false;

const SIZES: Record<ModalSize, string> = {
    xs: 'max-w-sm',
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
};

const SHEET: Record<Exclude<ModalBreakpoint, false>, string> = {
    xs: '',
    sm: 'max-sm:inset-x-0 max-sm:top-auto max-sm:bottom-0 max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:max-h-[92dvh] max-sm:rounded-b-none max-sm:data-starting-style:translate-y-full max-sm:data-ending-style:translate-y-full max-sm:data-starting-style:scale-100 max-sm:data-ending-style:scale-100',
    md: 'max-md:inset-x-0 max-md:top-auto max-md:bottom-0 max-md:w-full max-md:max-w-none max-md:translate-x-0 max-md:translate-y-0 max-md:max-h-[92dvh] max-md:rounded-b-none max-md:data-starting-style:translate-y-full max-md:data-ending-style:translate-y-full max-md:data-starting-style:scale-100 max-md:data-ending-style:scale-100',
    lg: 'max-lg:inset-x-0 max-lg:top-auto max-lg:bottom-0 max-lg:w-full max-lg:max-w-none max-lg:translate-x-0 max-lg:translate-y-0 max-lg:max-h-[92dvh] max-lg:rounded-b-none max-lg:data-starting-style:translate-y-full max-lg:data-ending-style:translate-y-full max-lg:data-starting-style:scale-100 max-lg:data-ending-style:scale-100',
    xl: 'max-xl:inset-x-0 max-xl:top-auto max-xl:bottom-0 max-xl:w-full max-xl:max-w-none max-xl:translate-x-0 max-xl:translate-y-0 max-xl:max-h-[92dvh] max-xl:rounded-b-none max-xl:data-starting-style:translate-y-full max-xl:data-ending-style:translate-y-full max-xl:data-starting-style:scale-100 max-xl:data-ending-style:scale-100',
};

export type ModalProps = {
    open?: boolean;
    onClose?: () => void;
    onClosed?: () => void;
    title?: React.ReactNode;
    description?: React.ReactNode;
    children?: React.ReactNode;
    footer?: React.ReactNode;
    size?: ModalSize;
    sheetBreakpoint?: ModalBreakpoint;
    dismissible?: boolean;
    className?: string;
};

export function Modal({
    open = true, onClose, onClosed, title, description, children, footer,
    size = 'md', sheetBreakpoint = 'sm', dismissible = true, className,
}: ModalProps) {
    return (
        <Dialog.Root
            open={open}
            onOpenChange={(nextOpen) => { if (!nextOpen && dismissible) { onClose?.(); } }}
            onOpenChangeComplete={(nextOpen) => { if (!nextOpen) { onClosed?.(); } }}
            disablePointerDismissal={!dismissible}
        >
            <Dialog.Portal>
                <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
                <Dialog.Popup
                    className={cn(
                        'fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col',
                        'rounded-2xl border bg-popover text-popover-foreground shadow-popover outline-none',
                        'transition-[translate,scale,opacity] duration-200 ease-out',
                        'data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0',
                        SIZES[size],
                        sheetBreakpoint ? SHEET[sheetBreakpoint] : '',
                        className,
                    )}
                >
                    {(title || dismissible) && (
                        <div className="flex items-start gap-4 px-6 pt-5 pb-2">
                            <div className="min-w-0 flex-1 space-y-1">
                                {title && <Dialog.Title className="text-lg leading-7 font-semibold">{title}</Dialog.Title>}
                                {description && (
                                    <Dialog.Description className="text-sm text-muted-foreground">{description}</Dialog.Description>
                                )}
                            </div>
                            {dismissible && (
                                <Dialog.Close
                                    aria-label="Close"
                                    className="-mt-1 -mr-2 inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none"
                                >
                                    <X className="size-5" />
                                </Dialog.Close>
                            )}
                        </div>
                    )}
                    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-3">{children}</div>
                    {footer && (
                        <div className="flex flex-col-reverse gap-2 px-6 pt-3 pb-5 sm:flex-row sm:justify-end">{footer}</div>
                    )}
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
}

export function ModalForm({ onSubmit, children, footer, ...modalProps }: Omit<ModalProps, 'children' | 'footer'> & {
    onSubmit: React.FormEventHandler<HTMLFormElement>,
    children: React.ReactNode,
    footer: React.ReactNode,
}) {
    return (
        <Modal {...modalProps}>
            <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
                {children}
                <div className="-mx-6 -mb-3 flex flex-col-reverse gap-2 bg-popover px-6 pt-2 pb-5 sm:flex-row sm:justify-end max-sm:sticky max-sm:bottom-0">
                    {footer}
                </div>
            </form>
        </Modal>
    );
}
