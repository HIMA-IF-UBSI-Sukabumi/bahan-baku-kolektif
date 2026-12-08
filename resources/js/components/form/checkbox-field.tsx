import type { ReactNode } from 'react';
import { FieldError } from './field-error';

interface CheckboxFieldProps {
    id: string;
    name: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    error?: string;
    className?: string;
    children: ReactNode;
}

export function CheckboxField({
    id,
    name,
    checked,
    onChange,
    error,
    className,
    children,
}: CheckboxFieldProps) {
    return (
        <div className={`flex flex-col gap-1.5 ${className ?? ''}`}>
            <label
                htmlFor={id}
                className="inline-flex cursor-pointer items-start gap-2.5"
            >
                <input
                    id={id}
                    type="checkbox"
                    name={name}
                    checked={checked}
                    onChange={(event) => onChange(event.target.checked)}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded-sm border-card-border text-harvest-amber focus:ring-harvest-amber disabled:cursor-not-allowed disabled:opacity-70"
                />
                <span className="font-body text-body-sm text-warm-brown">
                    {children}
                </span>
            </label>
            <FieldError id={`${id}-error`} message={error} />
        </div>
    );
}
