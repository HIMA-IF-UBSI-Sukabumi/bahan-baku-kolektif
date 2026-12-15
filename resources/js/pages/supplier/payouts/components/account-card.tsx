import { Landmark, QrCode, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PayoutAccount } from '../types';
import { maskAccountIdentifier, verificationLabel } from '../utils';

interface AccountCardProps {
    account: PayoutAccount;
    onEdit: (account: PayoutAccount) => void;
    onDelete: (account: PayoutAccount) => void;
    onSetDefault: (account: PayoutAccount) => void;
}

const methodIcons = {
    BANK: Landmark,
    E_WALLET: Wallet,
    QRIS: QrCode,
};

export function AccountCard({
    account,
    onEdit,
    onDelete,
    onSetDefault,
}: AccountCardProps) {
    const Icon = methodIcons[account.paymentType];
    const verified = account.verificationStatus === 'VERIFIED';

    return (
        <article
            className={cn(
                'flex h-full flex-col justify-between gap-4 rounded-lg bg-light-surface-container-lowest p-4 shadow-sm lg:p-5',
                account.isDefault
                    ? 'border-2 border-harvest-amber'
                    : 'border border-card-border',
            )}
        >
            <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-card-border bg-light-primary-container text-warm-brown">
                            <Icon className="size-5" aria-hidden="true" />
                        </span>
                        <div className="flex min-w-0 flex-col">
                            <h3 className="font-headline text-title-md text-warm-brown">
                                {account.providerName}
                            </h3>
                            <span className="font-mono text-mono-md text-medium-brown tabular-nums">
                                {maskAccountIdentifier(
                                    account.accountIdentifier,
                                    account.paymentType,
                                )}
                            </span>
                        </div>
                    </div>
                    {account.isDefault ? (
                        <span className="shrink-0 rounded-full bg-savings-bg px-2.5 py-0.5 font-body text-label-sm whitespace-nowrap text-savings-green">
                            Utama
                        </span>
                    ) : null}
                </div>

                <div className="flex flex-col gap-1">
                    {account.accountHolderName ? (
                        <span className="font-body text-body-sm text-warm-brown">
                            a.n. {account.accountHolderName}
                        </span>
                    ) : null}
                    {account.qrisImageUrl ? (
                        <img
                            src={account.qrisImageUrl}
                            alt={`QRIS ${account.providerName}`}
                            className="size-11 rounded border border-card-border bg-pale-cream object-cover"
                        />
                    ) : null}
                    <span
                        className={cn(
                            'inline-flex items-center gap-1 self-start rounded-full px-2.5 py-0.5 font-body text-label-sm',
                            verified
                                ? 'bg-savings-bg text-savings-green'
                                : 'border border-card-border bg-light-primary-container text-warm-brown',
                        )}
                    >
                        {verificationLabel(account.verificationStatus)}
                    </span>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-card-border pt-3">
                <button
                    type="button"
                    onClick={() => onEdit(account)}
                    className="rounded border border-card-border bg-pale-cream px-3 py-1.5 font-body text-label-sm whitespace-nowrap text-warm-brown"
                >
                    Ubah
                </button>
                {account.isDefault ? null : (
                    <button
                        type="button"
                        onClick={() => onSetDefault(account)}
                        className="rounded border border-card-border bg-light-primary-container px-3 py-1.5 font-body text-label-sm whitespace-nowrap text-warm-brown"
                    >
                        Jadikan Utama
                    </button>
                )}
                <button
                    type="button"
                    onClick={() => onDelete(account)}
                    className="rounded border border-danger-red bg-light-surface-container-lowest px-3 py-1.5 font-body text-label-sm whitespace-nowrap text-danger-red"
                >
                    Hapus
                </button>
            </div>
        </article>
    );
}
