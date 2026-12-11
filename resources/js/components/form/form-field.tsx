import type { ReactNode } from 'react';
import { FieldError } from './field-error';

const inputBase =
    'w-full rounded-md border bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-warm-brown placeholder:text-medium-brown/50 focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber focus:outline-none disabled:cursor-not-allowed disabled:opacity-70';

interface FormFieldProps {
    id: string;
    label: string;
    name: string;
    value: string;
    onChange: (value: string) => void;
    type?: 'text' | 'email' | 'password' | 'tel' | 'url' | 'number' | 'search';
    autoComplete?: string;
    list?: string;
    placeholder?: string;
    error?: string;
    onFocus?: () => void;
    adornment?: ReactNode;
    leadingAdornment?: ReactNode;
    hint?: ReactNode;
}

export function FormField({
    id,
    label,
    name,
    value,
    onChange,
    type = 'text',
    autoComplete,
    list,
    placeholder,
    error,
    onFocus,
    adornment,
    leadingAdornment,
    hint,
}: FormFieldProps) {
    return (
        <div className="flex flex-col gap-1.5">
            <label
                htmlFor={id}
                className="font-body text-label-lg text-warm-brown"
            >
                {label}
            </label>
            <div
                className={
                    adornment || leadingAdornment
                        ? 'relative flex items-center'
                        : undefined
                }
            >
                {leadingAdornment ? (
                    <span className="pointer-events-none absolute left-3.5 text-light-on-surface-variant">
                        {leadingAdornment}
                    </span>
                ) : null}
                <input
                    id={id}
                    name={name}
                    type={type}
                    autoComplete={autoComplete}
                    list={list}
                    placeholder={placeholder}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    onFocus={onFocus}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className={`${inputBase} ${leadingAdornment ? 'pl-10' : ''} ${
                        adornment ? 'pr-10' : ''
                    } ${error ? 'border-danger-red' : 'border-card-border'}`}
                />
                {adornment}
            </div>
            {hint}
            <FieldError id={`${id}-error`} message={error} />
        </div>
    );
}
