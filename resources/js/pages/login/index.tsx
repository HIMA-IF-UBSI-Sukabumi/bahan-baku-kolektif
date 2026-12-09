import { Head } from '@inertiajs/react';
import { LoginCard } from './components/login-card';
import { LoginLayout } from './components/login-layout';
import { useLoginForm } from './use-login-form';

interface LoginProps {
    flash?: {
        success?: string | null;
    };
}

export default function Login({ flash }: LoginProps) {
    const { form, submit, credentialError } = useLoginForm();

    return (
        <>
            <Head title="Masuk ke Akun" />
            <LoginLayout>
                <LoginCard
                    flash={flash}
                    form={form}
                    submit={submit}
                    credentialError={credentialError}
                />
            </LoginLayout>
        </>
    );
}
