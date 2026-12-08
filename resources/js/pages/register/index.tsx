import { Head } from "@inertiajs/react";
import { RegisterCard } from "./components/register-card";
import { RegisterLayout } from "./components/register-layout";
import { useRegisterForm } from "./use-register-form";

export default function Register() {
    const { form, isSupplier, submit } = useRegisterForm();

    return (
        <>
            <Head title="Buat Akun Baru" />
            <RegisterLayout isSupplier={isSupplier}>
                <RegisterCard form={form} submit={submit} />
            </RegisterLayout>
        </>
    );
}
