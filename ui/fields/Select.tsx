'use client'
import { useMemo } from 'react';
import { Combobox } from '@base-ui/react/combobox';
import { Select as BaseSelect } from '@base-ui/react/select';
import { Check, ChevronDown, ChevronsUpDown, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Option } from '@/next_utils/forms/types';
import { FieldShell, INPUT_CLASSES } from '@/next_utils/ui/fields/Field';
import { cn } from '@/next_utils/ui/cn';

type OptionValue = Option['value'];

const POPUP = 'origin-[var(--transform-origin)] overflow-y-auto overscroll-contain rounded-xl border bg-popover p-1 text-popover-foreground shadow-popover outline-none ' +
    'transition-[scale,opacity] duration-150 ease-out data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0';

const ITEM = 'grid min-h-9 cursor-pointer grid-cols-[1fr_1rem] items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm outline-none select-none ' +
    'data-highlighted:bg-accent data-selected:font-medium';

type CommonProps = {
    options: Option[];
    label?: React.ReactNode;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    hint?: React.ReactNode;
    error?: React.ReactNode;
    className?: string;
};

export function Select({ value, onChange, options, label, placeholder, required, disabled, hint, error, className }: CommonProps & {
    value: OptionValue | null | undefined;
    onChange: (value: OptionValue | null) => void;
}) {
    const items = useMemo(() => options.map((option) => ({ value: option.value, label: option.title })), [options]);
    return (
        <FieldShell label={label} required={required} hint={hint} error={error} className={className}>
            {(id, describedBy) => (
                <BaseSelect.Root<OptionValue>
                    id={id}
                    items={items}
                    value={value ?? null}
                    onValueChange={(nextValue) => onChange(nextValue)}
                    disabled={disabled}
                    required={required}
                >
                    <BaseSelect.Trigger
                        aria-describedby={describedBy}
                        aria-invalid={error ? true : undefined}
                        className={cn(INPUT_CLASSES, 'flex h-10 cursor-pointer items-center justify-between gap-2 text-left data-popup-open:border-ring')}
                    >
                        <BaseSelect.Value className="truncate data-placeholder:text-muted-foreground/70" placeholder={placeholder || ''} />
                        <BaseSelect.Icon className="text-muted-foreground"><ChevronsUpDown className="size-4" /></BaseSelect.Icon>
                    </BaseSelect.Trigger>
                    <BaseSelect.Portal>
                        <BaseSelect.Positioner className="z-[60] outline-none" sideOffset={6} alignItemWithTrigger={false}>
                            <BaseSelect.Popup className={cn(POPUP, 'max-h-[min(var(--available-height),20rem)] min-w-[var(--anchor-width)]')}>
                                <BaseSelect.List>
                                    {items.map((item) => (
                                        <BaseSelect.Item key={item.value} value={item.value} className={ITEM}>
                                            <BaseSelect.ItemText className="truncate">{item.label}</BaseSelect.ItemText>
                                            <BaseSelect.ItemIndicator className="text-primary"><Check className="size-4" /></BaseSelect.ItemIndicator>
                                        </BaseSelect.Item>
                                    ))}
                                </BaseSelect.List>
                            </BaseSelect.Popup>
                        </BaseSelect.Positioner>
                    </BaseSelect.Portal>
                </BaseSelect.Root>
            )}
        </FieldShell>
    );
}

function findOptions(options: Option[], values: OptionValue[]) {
    return values.map((value) => options.find((option) => option.value === value)).filter((option): option is Option => Boolean(option));
}

function ComboboxPopup() {
    const t = useTranslations('ui');
    return (
        <Combobox.Portal>
            <Combobox.Positioner className="z-[60] outline-none" sideOffset={6}>
                <Combobox.Popup className={cn(POPUP, 'max-h-[min(var(--available-height),20rem)] w-[var(--anchor-width)] max-w-[var(--available-width)]')}>
                    <Combobox.Empty>
                        <div className="px-2.5 py-2 text-sm text-muted-foreground">{t('nothing_found')}</div>
                    </Combobox.Empty>
                    <Combobox.List>
                        {(option: Option) => (
                            <Combobox.Item key={option.value} value={option} className={ITEM}>
                                <span className="truncate">{option.title}</span>
                                <Combobox.ItemIndicator className="text-primary"><Check className="size-4" /></Combobox.ItemIndicator>
                            </Combobox.Item>
                        )}
                    </Combobox.List>
                </Combobox.Popup>
            </Combobox.Positioner>
        </Combobox.Portal>
    );
}

const COMBOBOX_SHARED = {
    itemToStringLabel: (option: Option) => option.title,
    itemToStringValue: (option: Option) => String(option.value),
    isItemEqualToValue: (item: Option, value: Option) => item.value === value.value,
    autoHighlight: true,
};

export function ComboboxField({ value, onChange, options, label, placeholder, required, disabled, hint, error, className }: CommonProps & {
    value: OptionValue | null | undefined;
    onChange: (value: OptionValue | null) => void;
}) {
    const t = useTranslations('ui');
    const selected = useMemo(() => options.find((option) => option.value === value) || null, [options, value]);
    return (
        <FieldShell label={label} required={required} hint={hint} error={error} className={className}>
            {(id, describedBy) => (
                <Combobox.Root
                    {...COMBOBOX_SHARED}
                    items={options}
                    value={selected}
                    onValueChange={(option) => onChange((option as Option | null)?.value ?? null)}
                    disabled={disabled}
                >
                    <Combobox.InputGroup className="relative">
                        <Combobox.Input
                            id={id}
                            placeholder={placeholder || t('search_placeholder')}
                            aria-describedby={describedBy}
                            aria-invalid={error ? true : undefined}
                            autoComplete="off"
                            className={cn(INPUT_CLASSES, 'h-10 pr-16')}
                        />
                        <div className="absolute inset-y-0 right-1 flex items-center text-muted-foreground">
                            {selected && !required && (
                                <Combobox.Clear aria-label={t('clear')} className="flex size-8 cursor-pointer items-center justify-center rounded-md hover:bg-accent hover:text-foreground">
                                    <X className="size-4" />
                                </Combobox.Clear>
                            )}
                            <Combobox.Trigger aria-label={t('open')} className="flex size-8 cursor-pointer items-center justify-center rounded-md hover:bg-accent hover:text-foreground">
                                <ChevronDown className="size-4" />
                            </Combobox.Trigger>
                        </div>
                    </Combobox.InputGroup>
                    <ComboboxPopup />
                </Combobox.Root>
            )}
        </FieldShell>
    );
}

export function MultiComboboxField({ value, onChange, options, label, placeholder, required, disabled, hint, error, className }: CommonProps & {
    value: OptionValue[] | null | undefined;
    onChange: (value: OptionValue[]) => void;
}) {
    const t = useTranslations('ui');
    const selected = useMemo(() => findOptions(options, value || []), [options, value]);
    return (
        <FieldShell label={label} required={required} hint={hint} error={error} className={className}>
            {(id, describedBy) => (
                <Combobox.Root
                    {...COMBOBOX_SHARED}
                    multiple
                    items={options}
                    value={selected}
                    onValueChange={(nextOptions) => onChange((nextOptions as Option[]).map((option) => option.value))}
                    disabled={disabled}
                >
                    <Combobox.InputGroup
                        className={cn(INPUT_CLASSES, 'flex min-h-10 cursor-text flex-wrap items-center gap-1 px-1.5 py-1 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25')}
                    >
                        <Combobox.Chips className="flex w-full flex-wrap items-center gap-1">
                            {selected.map((option) => (
                                <Combobox.Chip
                                    key={option.value}
                                    className="flex h-7 items-center gap-1 rounded-md bg-muted pr-1 pl-2 text-sm outline-none data-highlighted:bg-accent focus-within:bg-accent"
                                >
                                    {option.title}
                                    <Combobox.ChipRemove aria-label={t('remove')} className="flex size-5 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-background hover:text-foreground">
                                        <X className="size-3.5" />
                                    </Combobox.ChipRemove>
                                </Combobox.Chip>
                            ))}
                            <Combobox.Input
                                id={id}
                                placeholder={selected.length ? '' : placeholder || t('search_placeholder')}
                                aria-describedby={describedBy}
                                autoComplete="off"
                                className="h-7 min-w-16 flex-1 bg-transparent px-1.5 text-base outline-none placeholder:text-muted-foreground/70 sm:text-sm"
                            />
                        </Combobox.Chips>
                    </Combobox.InputGroup>
                    <ComboboxPopup />
                </Combobox.Root>
            )}
        </FieldShell>
    );
}
