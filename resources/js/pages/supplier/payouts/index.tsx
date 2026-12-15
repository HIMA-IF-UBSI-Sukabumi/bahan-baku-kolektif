import { Head, router, usePage } from '@inertiajs/react';
import { FlaskConical } from 'lucide-react';
import { useEffect, useState } from 'react';
import { setDefaultAccount } from '@/actions/App/Http/Controllers/Supplier/PayoutController';
import { Modal } from '@/components/modal';
import { FlashNotice } from '@/components/flash-notice';
import { SupplierLayout } from '../components/supplier-layout';
import { AccountDeleteDialog } from './components/account-delete-dialog';
import { AccountFormModal } from './components/account-form-modal';
import { AccountTab } from './components/account-tab';
import { HistoryTab } from './components/history-tab';
import { PayoutDetailPanel } from './components/payout-detail-panel';
import { PayoutRequestDialog } from './components/payout-request-dialog';
import { PayoutTabs } from './components/payout-tabs';
import { SummaryTab } from './components/summary-tab';
import type {
    PayoutAccount,
    PayoutIndexProps,
    PayoutItem,
    PayoutTab,
} from './types';

interface AccountFormState {
    mode: 'create' | 'edit';
    account: PayoutAccount | null;
}

export default function PayoutIndex({
    title,
    businessName,
    summary,
    availablePools,
    accounts,
    payouts,
    filters,
}: PayoutIndexProps) {
    const { url, props } = usePage();
    const unreadNotificationsCount = Number(
        props.auth?.unreadNotificationsCount ?? 0,
    );
    const [activeTab, setActiveTab] = useState<PayoutTab>('summary');
    const [accountForm, setAccountForm] = useState<AccountFormState | null>(
        null,
    );
    const [deleteAccount, setDeleteAccount] = useState<PayoutAccount | null>(
        null,
    );
    const [requestOpen, setRequestOpen] = useState(false);
    const [detailOpen, setDetailOpen] = useState(false);
    const [detailId, setDetailId] = useState<string | null>(null);

    useEffect(() => {
        setDetailId(payouts.data[0]?.id ?? null);
        setDetailOpen(false);
    }, [url]);

    const selected =
        payouts.data.find((payout) => payout.id === detailId) ??
        payouts.data[0] ??
        null;

    const openDetail = (payout: PayoutItem): void => {
        setDetailId(payout.id);
        setDetailOpen(true);
    };

    return (
        <>
            <Head title={title} />

            <SupplierLayout
                title={title}
                businessName={businessName}
                unreadNotificationsCount={unreadNotificationsCount}
                compactMobileHeader
                headerAction={
                    <span className="inline-flex items-center gap-1 rounded-full border border-card-border bg-light-primary-container px-2.5 py-1 font-body text-label-sm whitespace-nowrap text-warm-brown">
                        <FlaskConical className="size-3.5" aria-hidden="true" />
                        Mode simulasi
                    </span>
                }
                headerActionClassName="inline-flex"
            >
                <FlashNotice message={props.flash?.success} tone="success" />
                <FlashNotice message={props.flash?.info} tone="info" />

                <PayoutTabs active={activeTab} onChange={setActiveTab} />

                {activeTab === 'summary' ? (
                    <SummaryTab
                        summary={summary}
                        onRequest={() => setRequestOpen(true)}
                    />
                ) : null}

                {activeTab === 'accounts' ? (
                    <AccountTab
                        accounts={accounts}
                        onAdd={() =>
                            setAccountForm({ mode: 'create', account: null })
                        }
                        onEdit={(account) =>
                            setAccountForm({ mode: 'edit', account })
                        }
                        onDelete={setDeleteAccount}
                        onSetDefault={(account) =>
                            router.patch(
                                setDefaultAccount.url(account.id),
                                undefined,
                                { preserveState: true, preserveScroll: true },
                            )
                        }
                    />
                ) : null}

                {activeTab === 'history' ? (
                    <HistoryTab
                        payouts={payouts}
                        sort={filters.sort}
                        selected={selected}
                        onSelect={(payout) => setDetailId(payout.id)}
                        onOpenDetail={openDetail}
                    />
                ) : null}
            </SupplierLayout>

            <PayoutRequestDialog
                open={requestOpen}
                pools={availablePools}
                accounts={accounts}
                onClose={() => setRequestOpen(false)}
            />

            {accountForm ? (
                <AccountFormModal
                    key={`${accountForm.mode}-${accountForm.account?.id ?? 'new'}`}
                    open
                    mode={accountForm.mode}
                    account={accountForm.account}
                    onClose={() => setAccountForm(null)}
                />
            ) : null}

            {deleteAccount ? (
                <AccountDeleteDialog
                    account={deleteAccount}
                    onClose={() => setDeleteAccount(null)}
                />
            ) : null}

            <div className="lg:hidden">
                <Modal
                    open={detailOpen && selected !== null}
                    title="Detail Payout"
                    onClose={() => setDetailOpen(false)}
                >
                    {selected ? (
                        <PayoutDetailPanel
                            payout={selected}
                            onClose={() => setDetailOpen(false)}
                        />
                    ) : null}
                </Modal>
            </div>
        </>
    );
}
