import { RotateCcw } from 'lucide-react';

interface DecisionEmptyStateProps {
    tab: 'pending' | 'history';
}

export function DecisionEmptyState({ tab }: DecisionEmptyStateProps) {
    return (
        <section className="flex flex-col items-center gap-2 rounded-lg border border-card-border bg-light-surface-container-lowest p-5 text-center shadow-sm lg:p-6">
            <span className="flex size-16 items-center justify-center rounded-lg border border-card-border bg-pale-cream text-harvest-amber">
                <RotateCcw className="size-8" aria-hidden="true" />
            </span>
            <h2 className="font-headline text-title-md text-warm-brown">
                {tab === 'pending'
                    ? 'Tidak ada keputusan yang tertunda'
                    : 'Belum ada riwayat keputusan'}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
                {tab === 'pending'
                    ? 'Keputusan kirim ulang akan muncul di sini saat pengiriman gagal.'
                    : 'Keputusan yang sudah diambil akan tampil di sini.'}
            </p>
        </section>
    );
}
