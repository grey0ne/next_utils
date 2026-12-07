import { forwardRef } from 'react';
import { cn } from '@/next_utils/ui/cn';
import { Spinner } from '@/next_utils/ui/components/Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'danger-soft' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE = 'inline-flex shrink-0 items-center justify-center gap-2 font-medium whitespace-nowrap select-none ' +
    'transition-[background-color,border-color,color,box-shadow] duration-150 cursor-pointer ' +
    'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 ' +
    'disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0';

const VARIANTS: Record<ButtonVariant, string> = {
    primary: 'bg-primary text-primary-foreground shadow-xs hover:bg-primary-hover',
    secondary: 'bg-muted text-foreground hover:bg-accent',
    outline: 'border border-input bg-card text-foreground shadow-xs hover:bg-accent',
    ghost: 'text-foreground hover:bg-accent',
    danger: 'bg-danger text-danger-foreground shadow-xs hover:bg-danger-hover focus-visible:ring-danger/40',
    'danger-soft': 'bg-danger-soft text-danger-soft-foreground hover:bg-danger-soft/70 focus-visible:ring-danger/40',
    link: 'text-primary underline-offset-4 hover:underline',
};

const SIZES: Record<ButtonSize, string> = {
    sm: 'h-8 rounded-md px-3 text-sm [&_svg]:size-4',
    md: 'h-10 rounded-lg px-4 text-sm [&_svg]:size-4',
    lg: 'h-12 rounded-lg px-6 text-base [&_svg]:size-5',
};

const ICON_SIZES: Record<ButtonSize, string> = {
    sm: 'size-8 rounded-md [&_svg]:size-4',
    md: 'size-10 rounded-lg [&_svg]:size-5',
    lg: 'size-12 rounded-lg [&_svg]:size-6',
};

export function buttonClasses({ variant = 'primary', size = 'md', className }: {
    variant?: ButtonVariant, size?: ButtonSize, className?: string,
} = {}) {
    return cn(BASE, VARIANTS[variant], variant === 'link' ? 'h-auto px-0' : SIZES[size], className);
}

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    fullWidth?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
    { variant = 'primary', size = 'md', loading = false, fullWidth = false, className, children, disabled, type = 'button', ...props },
    ref,
) {
    return (
        <button
            ref={ref}
            type={type}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            className={buttonClasses({ variant, size, className: cn(fullWidth && 'w-full', className) })}
            {...props}
        >
            {loading && <Spinner className="size-4" />}
            {children}
        </button>
    );
});

export type IconButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
    'aria-label': string;
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
    { variant = 'ghost', size = 'md', className, type = 'button', ...props },
    ref,
) {
    return (
        <button
            ref={ref}
            type={type}
            className={cn(BASE, VARIANTS[variant], ICON_SIZES[size], className)}
            {...props}
        />
    );
});

type LegacyColor = 'primary' | 'secondary' | 'inherit' | 'success' | 'error' | 'warning' | 'info';
type LegacyVariant = 'contained' | 'outlined' | 'text';
type LegacySize = 'small' | 'medium' | 'large';

export function legacyButtonProps(color?: LegacyColor, variant?: LegacyVariant, size?: LegacySize): {
    variant: ButtonVariant, size: ButtonSize,
} {
    const danger = color === 'error' || color === 'warning';
    let mapped: ButtonVariant;
    if (variant === 'outlined') {
        mapped = danger ? 'danger-soft' : 'outline';
    } else if (variant === 'text') {
        mapped = 'ghost';
    } else {
        mapped = danger ? 'danger' : (color === 'secondary' || color === 'inherit') ? 'secondary' : 'primary';
    }
    const mappedSize: ButtonSize = size === 'small' ? 'sm' : size === 'large' ? 'lg' : 'md';
    return { variant: mapped, size: mappedSize };
}
