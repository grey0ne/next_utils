'use client'
import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { Switch as BaseSwitch } from '@base-ui/react/switch';
import { Check, Minus } from 'lucide-react';
import { cn } from '@/next_utils/ui/cn';

type ToggleProps = {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: React.ReactNode;
    description?: React.ReactNode;
    disabled?: boolean;
    className?: string;
};

export function Checkbox({ checked, indeterminate = false, onChange, label, description, disabled, className }: ToggleProps & {
    indeterminate?: boolean;
}) {
    return (
        <label className={cn('flex cursor-pointer items-start gap-3 text-sm', disabled && 'cursor-not-allowed opacity-50', className)}>
            <BaseCheckbox.Root
                checked={checked}
                indeterminate={indeterminate}
                onCheckedChange={(value) => onChange(value)}
                disabled={disabled}
                className="mt-0.5 flex size-[18px] shrink-0 cursor-pointer items-center justify-center rounded-[5px] border border-input bg-card shadow-xs transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground"
            >
                <BaseCheckbox.Indicator
                    className="flex data-unchecked:not-data-indeterminate:hidden"
                    render={(props, state) => (
                        <span {...props}>
                            {state.indeterminate
                                ? <Minus className="size-3.5" strokeWidth={3} />
                                : <Check className="size-3.5" strokeWidth={3} />}
                        </span>
                    )}
                />
            </BaseCheckbox.Root>
            {(label || description) && (
                <span className="space-y-0.5">
                    {label && <span className="block font-medium">{label}</span>}
                    {description && <span className="block text-muted-foreground">{description}</span>}
                </span>
            )}
        </label>
    );
}

export function Switch({ checked, onChange, label, description, disabled, className }: ToggleProps) {
    return (
        <label className={cn('flex cursor-pointer items-start justify-between gap-4 text-sm', disabled && 'cursor-not-allowed opacity-50', className)}>
            {(label || description) && (
                <span className="space-y-0.5">
                    {label && <span className="block font-medium">{label}</span>}
                    {description && <span className="block text-muted-foreground">{description}</span>}
                </span>
            )}
            <BaseSwitch.Root
                checked={checked}
                onCheckedChange={(value) => onChange(value)}
                disabled={disabled}
                className="relative flex h-6 w-10 shrink-0 cursor-pointer rounded-full bg-input p-0.5 transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 data-checked:bg-primary"
            >
                <BaseSwitch.Thumb className="size-5 rounded-full bg-white shadow-sm transition-transform duration-200 data-checked:translate-x-4" />
            </BaseSwitch.Root>
        </label>
    );
}
