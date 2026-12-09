import { useState, type ReactNode } from 'react';
import { FormField } from './form-field';
import { Eye, EyeOff } from 'lucide-react';
import { PasswordStrength } from './password-strength';

interface PasswordFieldProps {
    id: string;
    label: string;
    name: string;
    value: string;
    onChange: (value: string) => void;
    autoComplete?: string;
    placeholder?: string;
    error?: string;
    onFocus?: () => void;
    showStrength?: boolean;
    showLabel?: string;
    hideLabel?: string;
    leadingAdornment?: ReactNode;
}

export function PasswordField({
    showStrength = false,
    showLabel = 'Tampilkan password',
    hideLabel = 'Sembunyikan password',
    ...props
}: PasswordFieldProps) {
    const [visible, setVisible] = useState(false);

    return (
        <FormField
            {...props}
            type={visible ? 'text' : 'password'}
            hint={
                showStrength ? (
                    <PasswordStrength password={props.value} />
                ) : undefined
            }
            adornment={
                <button
                    type="button"
                    onClick={() => setVisible((value) => !value)}
                    aria-label={visible ? hideLabel : showLabel}
                    className="absolute right-3 cursor-pointer rounded text-light-on-surface-variant hover:text-warm-brown focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {visible ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                </button>
            }
        />
    );
}
