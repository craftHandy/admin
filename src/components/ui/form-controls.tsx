import * as React from "react";
import { Controller } from "react-hook-form";
import type {
    Control,
    FieldPath,
    FieldValues,
    RegisterOptions,
} from "react-hook-form";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";

type CommonFieldProps<
    TFieldValues extends FieldValues = FieldValues,
    TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
    control: Control<TFieldValues>;
    name: TName;
    label?: React.ReactNode;
    rules?: RegisterOptions<TFieldValues, TName>;
    className?: string;
    inputClassName?: string;
    description?: React.ReactNode;
    disabled?: boolean;
};

type FormInputProps<
    TFieldValues extends FieldValues = FieldValues,
    TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = CommonFieldProps<TFieldValues, TName> & {
    type?: React.HTMLInputTypeAttribute;
    placeholder?: string;
    step?: string;
    min?: number;
    max?: number;
    autoComplete?: string;
    value?: string | number;
    onValueChange?: (value: string | number) => void;
};

export function FormInput<
    TFieldValues extends FieldValues = FieldValues,
    TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
    control,
    name,
    label,
    rules,
    className,
    inputClassName,
    description,
    disabled,
    type = "text",
    placeholder,
    step,
    min,
    max,
    autoComplete,
    value,
    onValueChange,
}: FormInputProps<TFieldValues, TName>) {
    return (
        <Controller
            name={name}
            control={control}
            rules={rules}
            render={({ field, fieldState }) => {
                const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
                    const nextValue = type === "number" ? event.target.value : event.target.value;
                    field.onChange(nextValue);
                    if (onValueChange) {
                        onValueChange(nextValue);
                    }
                };

                return (
                    <div className={cn("space-y-1", className)}>
                        {label ? (
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                {label}
                            </label>
                        ) : null}
                        <Input
                            {...field}
                            type={type}
                            placeholder={placeholder}
                            step={step}
                            min={min}
                            max={max}
                            autoComplete={autoComplete}
                            disabled={disabled}
                            value={value ?? field.value ?? ""}
                            onChange={handleChange}
                            onBlur={field.onBlur}
                            className={cn(inputClassName, fieldState.error ? "border-destructive!" : "border-border")}
                        />
                        {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
                        {fieldState.error ? (
                            <p className="text-xs text-destructive mt-0.5">{fieldState.error.message}</p>
                        ) : null}
                    </div>
                );
            }}
        />
    );
}

type FormTextareaProps<
    TFieldValues extends FieldValues = FieldValues,
    TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = CommonFieldProps<TFieldValues, TName> & {
    placeholder?: string;
    rows?: number;
    className?: string;
};

export function FormTextarea<
    TFieldValues extends FieldValues = FieldValues,
    TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
    control,
    name,
    label,
    rules,
    className,
    description,
    disabled,
    placeholder,
    rows = 4,
}: FormTextareaProps<TFieldValues, TName>) {
    return (
        <Controller
            name={name}
            control={control}
            rules={rules}
            render={({ field, fieldState }) => (
                <div className={cn("space-y-1", className)}>
                    {label ? (
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            {label}
                        </label>
                    ) : null}
                    <textarea
                        {...field}
                        placeholder={placeholder}
                        rows={rows}
                        disabled={disabled}
                        value={field.value ?? ""}
                        onChange={(event) => field.onChange(event.target.value)}
                        onBlur={field.onBlur}
                        className={cn(
                            "flex min-h-20 w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                            fieldState.error ? "border-destructive!" : "border-border"
                        )}
                    />
                    {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
                    {fieldState.error ? (
                        <p className="text-xs text-destructive mt-0.5">{fieldState.error.message}</p>
                    ) : null}
                </div>
            )}
        />
    );
}

type FormSelectProps<
    TFieldValues extends FieldValues = FieldValues,
    TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = CommonFieldProps<TFieldValues, TName> & {
    placeholder?: string;
    options: Array<{ value: string | number; label: string }>;
};

export function FormSelect<
    TFieldValues extends FieldValues = FieldValues,
    TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
    control,
    name,
    label,
    rules,
    className,
    description,
    disabled,
    placeholder,
    options,
}: FormSelectProps<TFieldValues, TName>) {
    return (
        <Controller
            name={name}
            control={control}
            rules={rules}
            render={({ field, fieldState }) => (
                <div className={cn("space-y-1", className)}>
                    {label ? (
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            {label}
                        </label>
                    ) : null}
                    <Select.Root value={String(field.value ?? "")} onValueChange={field.onChange} disabled={disabled}>
                        <Select.Trigger onBlur={field.onBlur} className={cn(
                            "flex h-10 w-full items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                            fieldState.error && "border-destructive!"
                        )}>
                            <Select.Value placeholder={placeholder} />
                            <Select.Icon><ChevronDown className="h-4 w-4 text-muted-foreground" /></Select.Icon>
                        </Select.Trigger>
                        <Select.Portal>
                            <Select.Content position="popper" sideOffset={4} className="z-50 max-h-60 w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border border-border bg-card shadow-md">
                                <Select.ScrollUpButton className="flex h-6 items-center justify-center"><ChevronUp className="h-4 w-4" /></Select.ScrollUpButton>
                                <Select.Viewport className="max-h-52 overflow-y-auto p-1">
                                    {options.map((option) => (
                                        <Select.Item key={option.value} value={String(option.value)} className="relative flex cursor-pointer items-center rounded-sm px-8 py-2 text-sm outline-none data-[highlighted]:bg-muted">
                                            <Select.ItemText>{option.label}</Select.ItemText>
                                            <Select.ItemIndicator className="absolute left-2"><Check className="h-4 w-4" /></Select.ItemIndicator>
                                        </Select.Item>
                                    ))}
                                </Select.Viewport>
                                <Select.ScrollDownButton className="flex h-6 items-center justify-center"><ChevronDown className="h-4 w-4" /></Select.ScrollDownButton>
                            </Select.Content>
                        </Select.Portal>
                    </Select.Root>
                    {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
                    {fieldState.error ? (
                        <p className="text-xs text-destructive mt-0.5">{fieldState.error.message}</p>
                    ) : null}
                </div>
            )}
        />
    );
}

type FormCheckboxProps<
    TFieldValues extends FieldValues = FieldValues,
    TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = CommonFieldProps<TFieldValues, TName> & {
    description?: React.ReactNode;
    onValueChange?: (checked: boolean) => void;
};

export function FormCheckbox<
    TFieldValues extends FieldValues = FieldValues,
    TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
    control,
    name,
    label,
    rules,
    className,
    description,
    disabled,
    onValueChange,
}: FormCheckboxProps<TFieldValues, TName>) {
    return (
        <Controller
            name={name}
            control={control}
            rules={rules}
            render={({ field, fieldState }) => (
                <div className={cn("flex items-start space-x-2", className)}>
                    <input
                        type="checkbox"
                        id={String(name)}
                        checked={Boolean(field.value)}
                        disabled={disabled}
                        onChange={(event) => {
                            field.onChange(event.target.checked);
                            onValueChange?.(event.target.checked);
                        }}
                        onBlur={field.onBlur}
                        className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary"
                    />
                    <div className="space-y-1">
                        {label ? (
                            <label htmlFor={String(name)} className="text-sm font-medium text-foreground cursor-pointer select-none">
                                {label}
                            </label>
                        ) : null}
                        {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
                        {fieldState.error ? (
                            <p className="text-xs text-destructive">{fieldState.error.message}</p>
                        ) : null}
                    </div>
                </div>
            )}
        />
    );
}

type FormSwitchProps<
    TFieldValues extends FieldValues = FieldValues,
    TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = CommonFieldProps<TFieldValues, TName> & {
    onValueChange?: (checked: boolean) => void;
};

export function FormSwitch<
    TFieldValues extends FieldValues = FieldValues,
    TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
    control,
    name,
    label,
    rules,
    className,
    description,
    disabled,
    onValueChange,
}: FormSwitchProps<TFieldValues, TName>) {
    const id = `switch-${String(name)}`;

    return (
        <Controller
            name={name}
            control={control}
            rules={rules}
            render={({ field, fieldState }) => (
                <div className={cn("flex items-start gap-3", className)}>
                    <button
                        id={id}
                        type="button"
                        role="switch"
                        aria-checked={Boolean(field.value)}
                        aria-describedby={description || fieldState.error ? `${id}-details` : undefined}
                        disabled={disabled}
                        onClick={() => {
                            const checked = !Boolean(field.value);
                            field.onChange(checked);
                            onValueChange?.(checked);
                        }}
                        onBlur={field.onBlur}
                        className={cn(
                            "relative mt-0.5 inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                            Boolean(field.value) ? "bg-primary" : "bg-muted",
                            fieldState.error && "ring-1 ring-destructive"
                        )}
                    >
                        <span
                            className={cn(
                                "pointer-events-none block size-4 rounded-full bg-background shadow-sm transition-transform",
                                Boolean(field.value) ? "translate-x-4" : "translate-x-0"
                            )}
                        />
                    </button>
                    <div className="space-y-1">
                        {label ? (
                            <label htmlFor={id} className="cursor-pointer select-none text-sm font-medium text-foreground">
                                {label}
                            </label>
                        ) : null}
                        {description || fieldState.error ? (
                            <div id={`${id}-details`}>
                                {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
                                {fieldState.error ? (
                                    <p className="text-xs text-destructive">{fieldState.error.message}</p>
                                ) : null}
                            </div>
                        ) : null}
                    </div>
                </div>
            )}
        />
    );
}
