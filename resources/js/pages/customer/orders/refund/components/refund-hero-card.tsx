import { AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';

interface RefundHeroCardProps {
    state: 'processing' | 'completed' | 'failed';
    code: string;
    requestedAt: string | null;
    completedAt: string | null;
    reference: string | null;
    total: number;
}

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
});

function formatDate(value: string | null): string | null {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return dateFormatter.format(date);
}

function statusBadge(state: RefundHeroCardProps['state']): {
    label: string;
    className: string;
} {
    if (state === 'completed') {
        return {
            label: 'Selesai',
            className: 'bg-savings-bg text-savings-green',
        };
    }

    if (state === 'failed') {
        return {
            label: 'Gagal',
            className: 'bg-light-error-container text-danger-red',
        };
    }

    return { label: 'Diproses', className: 'bg-warm-cream text-amber-hover' };
}

function heroCopy(
    state: RefundHeroCardProps['state'],
    completedAt: string | null,
): { title: string; description: string } {
    if (state === 'completed') {
        const completedLabel = formatDate(completedAt);

        return {
            title: 'Refund selesai',
            description: completedLabel
                ? `Dana sudah dikembalikan ke metode pembayaran awal kamu pada ${completedLabel} WIB.`
                : 'Dana sudah dikembalikan ke metode pembayaran awal kamu.',
        };
    }

    if (state === 'failed') {
        return {
            title: 'Refund gagal',
            description:
                'Dana belum dapat dikembalikan ke metode pembayaran awal kamu.',
        };
    }

    return {
        title: 'Refund sedang diproses',
        description:
            'Dana akan dikembalikan otomatis ke metode pembayaran awal kamu.',
    };
}

function StateIcon({ state }: { state: RefundHeroCardProps['state'] }) {
    if (state === 'completed') {
        return <CheckCircle2 className="size-5" aria-hidden="true" />;
    }

    if (state === 'failed') {
        return <AlertTriangle className="size-5" aria-hidden="true" />;
    }

    return <RefreshCw className="size-5" aria-hidden="true" />;
}

export function RefundHeroCard({
    state,
    code,
    requestedAt,
    completedAt,
    reference,
    total,
}: RefundHeroCardProps) {
    const badge = statusBadge(state);
    const copy = heroCopy(state, completedAt);
    const requestedLabel = formatDate(requestedAt);

    return (
        <section className="flex flex-col gap-4 rounded-xl border border-card-border bg-light-surface-container-lowest p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                    <h1 className="font-mono text-headline-md text-warm-brown tabular-nums">
                        {code}
                    </h1>
                    <span
                        className={`inline-flex items-center rounded-full px-3 py-1 font-body text-label-sm ${badge.className}`}
                    >
                        {badge.label}
                    </span>
                </div>
                {requestedLabel ? (
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                        Diajukan pada {requestedLabel} WIB
                    </p>
                ) : null}
            </div>

            <div className="flex items-start gap-3 border-t border-card-border pt-4">
                <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-warm-cream text-amber-hover">
                    <StateIcon state={state} />
                </span>
                <div className="min-w-0 flex-1">
                    <p className="font-headline text-title-md text-warm-brown">
                        {copy.title}
                    </p>
                    <p className="mt-1 font-body text-body-sm text-medium-brown">
                        {copy.description}
                    </p>
                    {state === 'processing' ? (
                        <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">
                            Estimasi 1–2 hari kerja
                        </p>
                    ) : null}
                    {reference ? (
                        <p className="mt-2 font-body text-body-sm text-warm-brown">
                            Nomor referensi:{' '}
                            <span className="font-mono tabular-nums">
                                {reference}
                            </span>
                        </p>
                    ) : null}
                </div>
            </div>

            <div className="rounded-lg bg-pale-cream p-4">
                <p className="font-body text-label-sm tracking-wide text-light-on-surface-variant uppercase">
                    Total Refund
                </p>
                <p className="mt-1 font-mono text-headline-md text-warm-brown tabular-nums">
                    {currencyFormatter.format(total)}
                </p>
            </div>
        </section>
    );
}
