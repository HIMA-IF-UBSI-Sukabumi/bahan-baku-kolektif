import { useState } from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import type { Supplier, SupplierPayoutAccount } from '../types';
import { formatDateTime, supplierInitials } from '../utils';
import { StatusBadge } from './status-badge';
import { SupplierDecisionForm } from './supplier-decision-form';

interface SupplierDetailProps {
    supplier: Supplier | null;
    onApprove: () => void;
    onDecisionComplete: () => void;
}

const paymentTypeLabels: Record<SupplierPayoutAccount['paymentType'], string> =
    {
        BANK: 'Bank',
        E_WALLET: 'Dompet digital',
        QRIS: 'QRIS',
    };

export function SupplierDetail({
    supplier,
    onApprove,
    onDecisionComplete,
}: SupplierDetailProps) {
    const [isReviewingAgain, setIsReviewingAgain] = useState(false);

    if (!supplier) {
        return (
            <aside className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-card-border bg-light-surface-container-lowest p-6 text-center shadow-sm lg:col-span-4">
                <p className="font-body text-body-sm text-medium-brown">
                    Pilih supplier untuk melihat detail pengajuan.
                </p>
            </aside>
        );
    }

    return (
        <aside
            aria-label={`Tinjau supplier ${supplier.businessName}`}
            className="flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm sm:p-5 lg:col-span-4"
        >
            <header className="flex items-center justify-between gap-2 border-b border-card-border pb-3">
                <h2 className="font-headline text-title-md text-warm-brown">
                    Tinjau Supplier
                </h2>
                <StatusBadge status={supplier.status} />
            </header>

            <section className="overflow-hidden rounded-lg border border-card-border">
                {supplier.bannerImage ? (
                    <img
                        src={supplier.bannerImage}
                        alt={`Banner ${supplier.businessName}`}
                        className="h-24 w-full object-cover"
                    />
                ) : (
                    <div
                        aria-hidden="true"
                        className="h-20 bg-gradient-to-r from-warm-cream via-pale-cream to-amber-accent/50"
                    />
                )}
                <div className="flex items-center gap-3 bg-pale-cream p-3">
                    {supplier.profileImage ? (
                        <img
                            src={supplier.profileImage}
                            alt={`Logo ${supplier.businessName}`}
                            className="size-11 shrink-0 rounded-lg border border-card-border object-cover"
                        />
                    ) : (
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-card-border bg-light-surface-container-lowest font-headline text-title-md text-warm-brown">
                            {supplierInitials(supplier.businessName)}
                        </span>
                    )}
                    <div className="flex min-w-0 flex-col">
                        <h3 className="truncate font-headline text-title-md text-warm-brown">
                            {supplier.businessName}
                        </h3>
                        <span className="font-body text-body-sm text-medium-brown">
                            Kontak: {supplier.contactName}
                            {supplier.phone ? ` · ${supplier.phone}` : ''}
                        </span>
                    </div>
                </div>
            </section>

            <section
                aria-label="Profil usaha dan akun"
                className="flex flex-col gap-3"
            >
                <div className="flex flex-col gap-0.5">
                    <span className="font-body text-label-sm text-medium-brown">
                        Email usaha (terpisah dari email login)
                    </span>
                    <span className="font-body text-body-sm break-all text-warm-brown">
                        {supplier.businessEmail ?? 'Belum diisi'}
                    </span>
                </div>

                <div className="flex items-start gap-2">
                    <MapPin
                        size={16}
                        className="mt-0.5 shrink-0 text-medium-brown"
                        aria-hidden="true"
                    />
                    <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="font-body text-label-sm text-medium-brown">
                            Alamat usaha
                        </span>
                        <span className="font-body text-body-sm text-warm-brown">
                            {supplier.address ?? 'Belum diisi'}
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded border border-card-border bg-pale-cream p-2.5">
                    <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="font-body text-label-sm text-medium-brown">
                            Username
                        </span>
                        <span className="font-mono text-mono-md break-all text-warm-brown">
                            {supplier.username}
                        </span>
                    </div>
                    <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="font-body text-label-sm text-medium-brown">
                            Email login
                        </span>
                        <span className="font-body text-body-sm break-all text-warm-brown">
                            {supplier.loginEmail}
                        </span>
                    </div>
                </div>
            </section>

            <section className="flex flex-col gap-2 border-t border-card-border pt-3">
                <h3 className="font-body text-label-sm text-warm-brown">
                    Rekening payout diajukan
                </h3>
                {supplier.payoutAccounts.length > 0 ? (
                    supplier.payoutAccounts.map((account) => (
                        <PayoutAccountCard key={account.id} account={account} />
                    ))
                ) : (
                    <p className="rounded border border-card-border bg-pale-cream p-3 font-body text-body-sm text-medium-brown">
                        Belum ada rekening payout yang diajukan.
                    </p>
                )}
            </section>

            {supplier.status === 'REJECTED' ? (
                <section className="flex flex-col gap-2 rounded-lg border border-danger-red/30 bg-light-error-container p-3">
                    <span className="font-body text-label-sm text-danger-red">
                        Alasan penolakan
                    </span>
                    <p className="font-body text-body-sm text-warm-brown">
                        {supplier.rejectionReason ??
                            'Alasan penolakan belum dicatat.'}
                    </p>
                    <span className="font-body text-label-sm text-medium-brown">
                        Ditinjau oleh {supplier.verifiedBy ?? 'Admin'} ·{' '}
                        {formatDateTime(supplier.verifiedAt)}
                    </span>
                </section>
            ) : null}

            {supplier.status === 'VERIFIED' ? (
                <p className="rounded-lg border border-savings-green/25 bg-savings-bg p-3 font-body text-body-sm text-savings-green">
                    Supplier terverifikasi oleh {supplier.verifiedBy ?? 'Admin'}{' '}
                    · {formatDateTime(supplier.verifiedAt)}
                </p>
            ) : supplier.status === 'PENDING' || isReviewingAgain ? (
                <section className="flex flex-col gap-2.5 border-t border-card-border pt-3">
                    {supplier.status === 'REJECTED' ? (
                        <p className="font-body text-body-sm text-medium-brown">
                            Periksa kembali data usaha dan rekening sebelum
                            memutuskan.
                        </p>
                    ) : null}
                    <SupplierDecisionForm
                        key={supplier.id}
                        supplier={supplier}
                        onApprove={onApprove}
                        onDecisionComplete={onDecisionComplete}
                    />
                </section>
            ) : (
                <section className="flex flex-wrap items-center justify-between gap-3 border-t border-card-border pt-3">
                    <span className="font-body text-body-sm text-medium-brown">
                        Tinjau ulang data supplier yang telah diperbarui.
                    </span>
                    <button
                        type="button"
                        onClick={() => setIsReviewingAgain(true)}
                        className="cursor-pointer rounded bg-harvest-amber px-5 py-2.5 font-body text-label-lg text-on-harvest-amber transition-colors hover:bg-amber-hover"
                    >
                        Tinjau Ulang
                    </button>
                </section>
            )}

            <section className="flex flex-col gap-1.5 border-t border-card-border pt-3">
                <h3 className="font-body text-label-sm text-warm-brown">
                    Riwayat keputusan
                </h3>
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-body text-body-sm">
                    <span className="text-warm-brown">
                        Pendaftaran diajukan
                    </span>
                    <span className="text-medium-brown tabular-nums">
                        {formatDateTime(supplier.registeredAt)}
                    </span>
                </div>
                {supplier.verifiedAt ? (
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-body text-body-sm">
                        <span className="text-warm-brown">
                            Ditinjau oleh {supplier.verifiedBy ?? 'Admin'}
                        </span>
                        <span className="text-medium-brown tabular-nums">
                            {formatDateTime(supplier.verifiedAt)}
                        </span>
                    </div>
                ) : null}
            </section>
        </aside>
    );
}

interface PayoutAccountCardProps {
    account: SupplierPayoutAccount;
}

function PayoutAccountCard({ account }: PayoutAccountCardProps) {
    return (
        <article className="flex flex-col gap-2 rounded-lg border border-card-border bg-pale-cream p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-body text-label-lg text-warm-brown">
                    {account.providerName} {account.accountIdentifier}
                </span>
                <StatusBadge status={account.verificationStatus} />
            </div>
            <span className="font-body text-body-sm text-medium-brown">
                {paymentTypeLabels[account.paymentType]}
                {account.accountHolderName
                    ? ` · a.n. ${account.accountHolderName}`
                    : ''}
            </span>
            {account.qrisImage ? (
                <div className="flex items-center gap-3 border-t border-card-border pt-2">
                    <img
                        src={account.qrisImage}
                        alt={`Pratinjau dokumen QRIS ${account.providerName}`}
                        className="size-20 rounded border border-card-border bg-white object-contain p-1"
                    />
                    <a
                        href={account.qrisImage}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-body text-label-sm text-info-blue underline underline-offset-2"
                    >
                        Lihat dokumen
                        <ExternalLink size={13} aria-hidden="true" />
                    </a>
                </div>
            ) : null}
        </article>
    );
}
