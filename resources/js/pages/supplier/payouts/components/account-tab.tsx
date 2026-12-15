import { Clock, Plus } from 'lucide-react';
import type { PayoutAccount } from '../types';
import { AccountCard } from './account-card';

interface AccountTabProps {
    accounts: PayoutAccount[];
    onAdd: () => void;
    onEdit: (account: PayoutAccount) => void;
    onDelete: (account: PayoutAccount) => void;
    onSetDefault: (account: PayoutAccount) => void;
}

export function AccountTab({
    accounts,
    onAdd,
    onEdit,
    onDelete,
    onSetDefault,
}: AccountTabProps) {
    const hasVerifiedAccount = accounts.some(
        (account) => account.verificationStatus === 'VERIFIED',
    );

    return (
        <section className="flex flex-col gap-3 border-t border-card-border pt-3 lg:gap-4 lg:pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                    <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                        Rekening Payout
                    </h2>
                    <p className="font-body text-body-sm text-medium-brown">
                        Kelola tujuan pencairan dana (Bank, E-Wallet, atau QRIS)
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onAdd}
                    className="inline-flex items-center gap-1.5 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg whitespace-nowrap text-on-harvest-amber hover:bg-amber-hover"
                >
                    <Plus className="size-4" aria-hidden="true" />
                    Tambah Rekening
                </button>
            </div>

            {!hasVerifiedAccount ? (
                <section className="flex flex-col items-center gap-2 rounded-lg border border-card-border bg-light-surface-container-lowest p-5 text-center shadow-sm lg:p-6">
                    <span className="flex size-16 items-center justify-center rounded-lg border border-card-border bg-pale-cream text-harvest-amber">
                        <Clock className="size-8" aria-hidden="true" />
                    </span>
                    <h3 className="font-headline text-title-md text-warm-brown">
                        Tunggu akun diverifikasi
                    </h3>
                    <p className="font-body text-body-sm text-medium-brown">
                        Tambahkan rekening payout dan tunggu verifikasi admin
                        sebelum dana dapat dicairkan.
                    </p>
                </section>
            ) : null}

            {accounts.length === 0 ? null : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3 lg:gap-4">
                    {accounts.map((account) => (
                        <AccountCard
                            key={account.id}
                            account={account}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            onSetDefault={onSetDefault}
                        />
                    ))}
                </div>
            )}

            <div
                role="note"
                className="flex items-center gap-2.5 rounded-lg border border-card-border bg-pale-cream p-3.5"
            >
                <span className="font-body text-body-sm text-warm-brown">
                    Mengubah rekening tidak memengaruhi payout yang sudah
                    dibuat.
                </span>
            </div>
        </section>
    );
}
