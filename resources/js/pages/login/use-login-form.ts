import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { store as loginStore } from '@/actions/App/Http/Controllers/Auth/LoginController';

export interface LoginFormValues {
    username: string;
    password: string;
    remember: boolean;
}

const createInitialValues = (): LoginFormValues => ({
    username: '',
    password: '',
    remember: false,
});

export function useLoginForm() {
    const form = useForm<LoginFormValues>(createInitialValues());

    const submit = (event: FormEvent): void => {
        event.preventDefault();

        form.post(loginStore.url(), {
            onError: () => form.reset('password'),
        });
    };

    const credentialError =
        form.errors.username === 'Username atau password salah.' ||
        (typeof form.errors.username === 'string' &&
            form.errors.username.startsWith('Terlalu banyak percobaan masuk.'))
            ? form.errors.username
            : undefined;

    return {
        form,
        submit,
        credentialError,
        hasCredentialError: Boolean(credentialError),
    };
}

export type LoginFormApi = ReturnType<typeof useLoginForm>;
