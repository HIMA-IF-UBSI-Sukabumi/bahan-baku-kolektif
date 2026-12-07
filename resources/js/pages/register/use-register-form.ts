import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { store as registerStore } from '@/actions/App/Http/Controllers/Auth/RegisterController';

export type Role = 'customer' | 'supplier';

export interface RegisterFormValues {
    role: Role;
    username: string;
    email: string;
    password: string;
    password_confirmation: string;
    terms: boolean;
    full_name: string;
    phone: string;
    business_name: string;
    contact_name: string;
    business_email: string;
    business_phone: string;
}

const createInitialValues = (): RegisterFormValues => ({
    role: 'customer',
    username: '',
    email: '',
    password: '',
    password_confirmation: '',
    terms: false,
    full_name: '',
    phone: '',
    business_name: '',
    contact_name: '',
    business_email: '',
    business_phone: '',
});

export function useRegisterForm() {
    const form = useForm<RegisterFormValues>(createInitialValues());

    const isSupplier = form.data.role === 'supplier';

    const submit = (event: FormEvent): void => {
        event.preventDefault();

        if (form.data.password !== form.data.password_confirmation) {
            form.setError('password', 'Konfirmasi password tidak cocok.');

            return;
        }

        form.post(registerStore.url(), {
            onSuccess: () => form.reset('password', 'password_confirmation'),
        });
    };

    return { form, isSupplier, submit };
}

export type RegisterFormApi = ReturnType<typeof useRegisterForm>;
