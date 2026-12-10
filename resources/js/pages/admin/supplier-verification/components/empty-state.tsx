import { Inbox } from 'lucide-react';
import type { VerificationStatusFilter } from '../types';

interface EmptyStateProps {
    status: VerificationStatusFilter;
    hasFilters: boolean;
}

const emptyMessages: Record<VerificationStatusFilter, string> = {
    pending: 'Tidak ada supplier yang menunggu verifikasi',
    verified: 'Belum ada supplier yang terverifikasi',
    rejected: 'Belum ada supplier yang ditolak',
};

export function EmptyState({ status, hasFilters }: EmptyStateProps) {
    return (
        <section className="flex flex-col items-center gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest px-5 py-8 text-center shadow-sm sm:px-8">
            <span className="flex size-14 items-center justify-center rounded-full bg-pale-cream text-harvest-amber">
                <Inbox size={28} aria-hidden="true" />
            </span>
            <div className="flex max-w-lg flex-col gap-1">
                <h2 className="font-headline text-title-md text-warm-brown">
                    {hasFilters
                        ? 'Supplier tidak ditemukan'
                        : emptyMessages[status]}
                </h2>
                <p className="font-body text-body-sm text-medium-brown">
                    {hasFilters
                        ? 'Coba ubah kata pencarian atau rentang tanggal.'
                        : 'Pengajuan baru akan muncul di antrean ini setelah supplier mendaftar.'}
                </p>
            </div>
        </section>
    );
}
