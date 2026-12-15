import { useForm } from '@inertiajs/react';
import { Wallet } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { store as storePayout } from '@/actions/App/Http/Controllers/Supplier/PayoutController';
import { Modal } from '@/components/modal';
import type { PayoutAccount, AvailablePool } from '../types';
import { formatCurrency, maskAccountIdentifier } from '../utils';

interface PayoutRequestDialogProps {
    open: boolean;
    pools: AvailablePool[];
    accounts: PayoutAccount[];
    onClose: () => void;
}

export function PayoutRequestDialog({
    open,
    pools,
    accounts,
    onClose,
}: PayoutRequestDialogProps) {
    const [idempotencyKey] = useState(() => crypto.randomUUID());
    const verifiedAccounts = accounts.filter(
        (account) => account.verificationStatus === 'VERIFIED',
    );
    const form = useForm({
        pool_id: pools[0]?.id ?? '',
        payout_account_id:
            verifiedAccounts.find((account) => account.isDefault)?.id ??
            verifiedAccounts[0]?.id ??
            '',
        idempotency_key: idempotencyKey,
        payout: '',
    });

    const selectedPool = pools.find((pool) => pool.id === form.data.pool_id);
    const selectedAccount = verifiedAccounts.find(
        (account) => account.id === form.data.payout_account_id,
    );

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        form.post(storePayout.url(), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: onClose,
        });
    };

    return (
        <Modal open={open} title="Ajukan Payout" onClose={onClose} width="lg">
            <form onSubmit={submit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label
                        htmlFor="payout-pool"
                        className="font-body text-label-lg text-warm-brown"
                    >
                        Pool Selesai
                    </label>
                    <select
                        id="payout-pool"
                        value={form.data.pool_id}
                        onChange={(event) =>
                            form.setData('pool_id', event.target.value)
                        }
                        className="w-full rounded border border-card-border bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-warm-brown"
                    >
                        <option value="">Pilih pool</option>
                        {pools.map((pool) => (
                            <option key={pool.id} value={pool.id}>
                                {pool.title} —{' '}
                                {formatCurrency(pool.eligibleAmount)}
                            </option>
                        ))}
                    </select>
                    {form.errors.pool_id ? (
                        <p className="font-body text-label-sm text-danger-red">
                            {form.errors.pool_id}
                        </p>
                    ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label
                        htmlFor="payout-account"
                        className="font-body text-label-lg text-warm-brown"
                    >
                        Rekening Tujuan
                    </label>
                    <select
                        id="payout-account"
                        value={form.data.payout_account_id}
                        onChange={(event) =>
                            form.setData(
                                'payout_account_id',
                                event.target.value,
                            )
                        }
                        className="w-full rounded border border-card-border bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-warm-brown"
                    >
                        <option value="">Pilih rekening terverifikasi</option>
                        {verifiedAccounts.map((account) => (
                            <option key={account.id} value={account.id}>
                                {account.providerName} •{' '}
                                {maskAccountIdentifier(
                                    account.accountIdentifier,
                                    account.paymentType,
                                )}
                            </option>
                        ))}
                    </select>
                    {form.errors.payout_account_id ? (
                        <p className="font-body text-label-sm text-danger-red">
                            {form.errors.payout_account_id}
                        </p>
                    ) : null}
                </div>

                <div className="flex items-center justify-between gap-2 rounded-lg border border-card-border bg-pale-cream p-3.5">
                    <span className="font-body text-body-sm text-medium-brown">
                        Jumlah payout
                    </span>
                    <span className="font-headline text-title-md text-savings-green tabular-nums">
                        {formatCurrency(selectedPool?.eligibleAmount ?? '0')}
                    </span>
                </div>

                {selectedAccount ? (
                    <p className="font-body text-body-sm text-medium-brown">
                        Tujuan: {selectedAccount.providerName} •{' '}
                        {maskAccountIdentifier(
                            selectedAccount.accountIdentifier,
                            selectedAccount.paymentType,
                        )}
                    </p>
                ) : null}

                {form.errors.payout ? (
                    <p
                        role="alert"
                        className="font-body text-label-sm text-danger-red"
                    >
                        {form.errors.payout}
                    </p>
                ) : null}

                <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-card-border pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded border border-card-border bg-light-surface-container-lowest px-4 py-2.5 font-body text-label-lg text-warm-brown"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={
                            form.processing || verifiedAccounts.length === 0
                        }
                        className="inline-flex items-center gap-1.5 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber hover:bg-amber-hover disabled:opacity-50"
                    >
                        <Wallet className="size-4" aria-hidden="true" />
                        Ajukan Payout
                    </button>
                </div>
            </form>
        </Modal>
    );
}
