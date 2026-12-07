import { FieldError } from '@/components/form/field-error';
import { RoleCard } from './role-card';
import type { Role } from '../use-register-form';

interface RoleSelectorProps {
    value: Role;
    error?: string;
    onChange: (role: Role) => void;
}

export function RoleSelector({ value, error, onChange }: RoleSelectorProps) {
    return (
        <>
            <div
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                role="radiogroup"
                aria-label="Pilih peran akun"
            >
                <RoleCard
                    label="Customer"
                    description="Saya ingin membeli bahan baku"
                    active={value === 'customer'}
                    onSelect={() => onChange('customer')}
                />
                <RoleCard
                    label="Supplier"
                    description="Saya ingin menjual lewat pool"
                    active={value === 'supplier'}
                    onSelect={() => onChange('supplier')}
                />
            </div>
            <FieldError id="reg-role-error" message={error} />
        </>
    );
}
