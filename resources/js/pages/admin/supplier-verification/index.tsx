import {
    Head,
    router,
    setLayoutProps,
    useForm,
    usePage,
} from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { approve as approveSupplier } from '@/actions/App/Http/Controllers/Admin/SupplierVerificationController';
import { AdminLayout } from '@/components/admin-layout';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Modal } from '@/components/modal';
import { index as supplierVerificationIndex } from '@/routes/admin/supplier-verification';
import type {
    Supplier,
    SupplierVerificationFilters,
    SupplierVerificationPageComponent,
    SupplierVerificationPageProps,
    VerificationStatusFilter,
} from './types';
import { EmptyState } from './components/empty-state';
import { LoadingState } from './components/loading-state';
import { StatusTabs } from './components/status-tabs';
import { SuccessNotice } from './components/success-notice';
import { SupplierDetail } from './components/supplier-detail';
import { SupplierPagination } from './components/supplier-pagination';
import { SupplierQueue } from './components/supplier-queue';
import { VerificationFilters } from './components/verification-filters';

const SupplierVerification: SupplierVerificationPageComponent = ({
    suppliers,
    filters,
    counts,
    notificationCount,
    pendingSupplierCount,
}) => {
    const { flash } = usePage<SupplierVerificationPageProps>().props;
    const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(
        suppliers.data[0] ?? null,
    );
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isApprovalDialogOpen, setIsApprovalDialogOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const approvalForm = useForm({});

    setLayoutProps({
        title: 'Verifikasi Supplier',
        notificationCount,
        pendingSupplierCount,
        showSearch: false,
    });

    useEffect(() => {
        setSelectedSupplier((currentSupplier) => {
            if (!currentSupplier) {
                return suppliers.data[0] ?? null;
            }

            return (
                suppliers.data.find(
                    (supplier) => supplier.id === currentSupplier.id,
                ) ??
                suppliers.data[0] ??
                null
            );
        });
    }, [suppliers.data]);

    const applyFilters = (
        nextFilters: Partial<SupplierVerificationFilters>,
    ): void => {
        const updatedFilters = {
            status: nextFilters.status ?? filters.status,
            search: nextFilters.search ?? filters.search,
            date_from: nextFilters.dateFrom ?? filters.dateFrom,
            date_to: nextFilters.dateTo ?? filters.dateTo,
        };

        router.get(supplierVerificationIndex.url(), updatedFilters, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onStart: () => setIsLoading(true),
            onFinish: () => setIsLoading(false),
        });
    };

    const selectSupplier = (supplier: Supplier): void => {
        setSelectedSupplier(supplier);
        setIsDetailModalOpen(window.matchMedia('(max-width: 1023px)').matches);
    };

    const closeDetails = (): void => {
        setIsDetailModalOpen(false);
    };

    const finishDecision = (): void => {
        setSelectedSupplier(null);
        setIsApprovalDialogOpen(false);
        setIsDetailModalOpen(false);
        approvalForm.reset();
    };

    const approveSelectedSupplier = (): void => {
        if (!selectedSupplier) {
            return;
        }

        approvalForm.post(approveSupplier(selectedSupplier.id).url, {
            preserveScroll: true,
            onSuccess: finishDecision,
        });
    };

    const hasFilters = Boolean(
        filters.search || filters.dateFrom || filters.dateTo,
    );

    return (
        <>
            <Head title="Verifikasi Supplier" />

            <SuccessNotice message={flash.success} />

            <section className="flex flex-col gap-4">
                <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
                    <StatusTabs
                        currentStatus={filters.status}
                        counts={counts}
                        onChange={(status: VerificationStatusFilter) =>
                            applyFilters({ status })
                        }
                    />
                    <VerificationFilters
                        filters={filters}
                        onApply={(searchFilters) => applyFilters(searchFilters)}
                    />
                </div>

                {isLoading ? (
                    <LoadingState />
                ) : suppliers.data.length === 0 ? (
                    <EmptyState
                        status={filters.status}
                        hasFilters={hasFilters}
                    />
                ) : (
                    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
                        <div className="flex min-w-0 flex-col gap-4 lg:col-span-8">
                            <SupplierQueue
                                suppliers={suppliers}
                                selectedSupplierId={
                                    selectedSupplier?.id ?? null
                                }
                                onSelect={selectSupplier}
                            />
                            <SupplierPagination links={suppliers.links} />
                        </div>

                        <div className="hidden lg:col-span-4 lg:block">
                            <SupplierDetail
                                key={selectedSupplier?.id ?? 'empty'}
                                supplier={selectedSupplier}
                                onApprove={() => setIsApprovalDialogOpen(true)}
                                onDecisionComplete={finishDecision}
                            />
                        </div>
                    </div>
                )}
            </section>

            <Modal
                open={isDetailModalOpen && selectedSupplier !== null}
                title="Tinjau Supplier"
                onClose={closeDetails}
                width="lg"
            >
                <SupplierDetail
                    key={selectedSupplier?.id ?? 'empty'}
                    supplier={selectedSupplier}
                    onApprove={() => setIsApprovalDialogOpen(true)}
                    onDecisionComplete={finishDecision}
                />
            </Modal>

            <ConfirmDialog
                open={isApprovalDialogOpen && selectedSupplier !== null}
                title="Setujui supplier ini?"
                description={`${selectedSupplier?.businessName ?? 'Supplier'} dapat membuka pool setelah disetujui.`}
                confirmLabel="Ya, Setujui"
                onClose={() => setIsApprovalDialogOpen(false)}
                onConfirm={approveSelectedSupplier}
                processing={approvalForm.processing}
            />
        </>
    );
};

SupplierVerification.layout = [[AdminLayout, { title: 'Verifikasi Supplier' }]];

export default SupplierVerification;
