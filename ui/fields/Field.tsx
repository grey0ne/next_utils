import { forwardRef, useId } from 'react';
import { cn } from '@/next_utils/ui/cn';

export const INPUT_CLASSES = 'w-full min-w-0 rounded-lg border border-input bg-card px-3 text-base text-foreground shadow-xs sm:text-sm ' +
    'transition-[border-color,box-shadow] duration-150 outline-none placeholder:text-muted-foreground/70 ' +
    'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25 ' +
    'disabled:cursor-not-allowed disabled:opacity-50 ' +
    'aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/20';

export type FieldShellProps = {
    label?: React.ReactNode;
    required?: boolean;
    hint?: React.ReactNode;
    error?: React.ReactNode;
    className?: string;
    children: (id: string, describedBy: string | undefined) => React.ReactNode;
};

export function FieldShell({ label, required, hint, error, className, children }: FieldShellProps) {
    const id = useId();
    const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
    return (
        <div className={cn('flex flex-col gap-1.5', className)}>
            {label && (
                <label htmlFor={id} className="text-sm font-medium text-foreground">
                    {label}
                    {required && <span className="ml-0.5 text-danger" aria-hidden>*</span>}
                </label>
            )}
            {children(id, describedBy)}
            {error
                ? <p id={`${id}-error`} className="text-xs text-danger">{error}</p>
                : hint && <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p>}
        </div>
    );
}

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
    label?: React.ReactNode;
    hint?: React.ReactNode;
    error?: React.ReactNode;
    startIcon?: React.ReactNode;
    containerClassName?: string;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
    { label, hint, error, required, startIcon, className, containerClassName, ...props },
    ref,
) {
    return (
        <FieldShell label={label} required={required} hint={hint} error={error} className={containerClassName}>
            {(id, describedBy) => (
                <div className="relative">
                    {startIcon && (
                        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted-foreground [&_svg]:size-4">
                            {startIcon}
                        </span>
                    )}
                    <input
                        ref={ref}
                        id={props.id || id}
                        aria-invalid={error ? true : undefined}
                        aria-describedby={describedBy}
                        aria-required={required || undefined}
                        className={cn(INPUT_CLASSES, 'h-10', startIcon && 'pl-9', className)}
                        {...props}
                    />
                </div>
            )}
        </FieldShell>
    );
});

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
    label?: React.ReactNode;
    hint?: React.ReactNode;
    error?: React.ReactNode;
    containerClassName?: string;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
    { label, hint, error, required, className, containerClassName, rows = 4, ...props },
    ref,
) {
    return (
        <FieldShell label={label} required={required} hint={hint} error={error} className={containerClassName}>
            {(id, describedBy) => (
                <textarea
                    ref={ref}
                    id={props.id || id}
                    rows={rows}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy}
                    aria-required={required || undefined}
                    className={cn(INPUT_CLASSES, 'field-sizing-content min-h-20 resize-y py-2', className)}
                    {...props}
                />
            )}
        </FieldShell>
    );
});
