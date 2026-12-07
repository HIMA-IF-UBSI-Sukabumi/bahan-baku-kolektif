import { Form, Head } from '@inertiajs/react';
import { logout } from '@/routes';

export default function Dashboard() {
    return (
        <>
            <Head title="Dashboard" />

            <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-warm-cream font-body text-warm-brown">
                <h1 className="font-headline text-headline-md">Dashboard</h1>

                <Form {...logout.form()}>
                    <button
                        type="submit"
                        className="duration-state-change inline-flex cursor-pointer items-center justify-center rounded-md border border-card-border bg-light-surface-container-lowest px-5 py-2.5 font-body text-label-lg font-bold text-warm-brown transition-colors ease-state-change hover:bg-pale-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber"
                    >
                        Keluar
                    </button>
                </Form>
            </main>
        </>
    );
}
