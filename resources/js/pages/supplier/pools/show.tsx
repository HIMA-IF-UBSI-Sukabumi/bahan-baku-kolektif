import { Head, useForm, usePage } from '@inertiajs/react';
import { Clock } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import supplier from '@/routes/supplier';
import { SupplierLayout } from '../components/supplier-layout';
import {
    ActivityTimeline,
    ActionBanner,
    ParticipantTable,
    PoolActions,
    PoolIdentityCard,
    ProgressCard,
    ShippingSummaryCard,
} from './components/pool-detail-sections';
import type { PoolShowProps } from './types';

function toInputValue(iso: string): string {
    const date = new Date(iso);

    if (Number.isNaN(date.getTime())) {
        return '';
    }

    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
        .toISOString()
        .slice(0, 16);
}

export default function PoolShow({
    title,
    businessName,
    pool,
    participants,
    shippingSummary,
    activities,
}: PoolShowProps) {
    const { props } = usePage();
    const unreadNotificationsCount = Number(
        props.auth?.unreadNotificationsCount ?? 0,
    );
    const [extendOpen, setExtendOpen] = useState(false);
    const form = useForm({ deadline: toInputValue(pool.deadline) });

    const submitExtension = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        form.transform((data) => ({
            deadline: data.deadline
                ? new Date(data.deadline).toISOString()
                : '',
        }));
        form.patch(supplier.pools.extendDeadline.url(pool.id), {
            onSuccess: () => setExtendOpen(false),
        });
    };

    return (
        <>
            <Head title={title} />

            <SupplierLayout
                title={pool.title}
                businessName={businessName}
                unreadNotificationsCount={unreadNotificationsCount}
                headerBack={{
                    href: supplier.pools.index.url(),
                    label: 'Pool Saya',
                }}
                compactMobileHeader
                hideMobileTitle
            >
                <PoolIdentityCard pool={pool} />
                <ProgressCard pool={pool} />
                <ActionBanner
                    pool={pool}
                    onExtend={() => setExtendOpen(true)}
                />
                <PoolActions pool={pool} />

                {extendOpen ? (
                    <form
                        onSubmit={submitExtension}
                        className="flex flex-col gap-3 rounded-lg border border-amber-gold bg-pale-cream p-4"
                    >
                        <div className="flex items-center gap-2">
                            <Clock
                                className="size-4 text-on-amber-gold"
                                aria-hidden="true"
                            />
                            <p className="font-body text-body-sm text-warm-brown">
                                Perpanjang deadline sebelum batas refund
                                otomatis.
                            </p>
                        </div>
                        <input
                            type="datetime-local"
                            value={form.data.deadline}
                            onChange={(event) =>
                                form.setData('deadline', event.target.value)
                            }
                            className="w-full rounded border border-card-border bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md tabular-nums"
                        />
                        <div className="flex gap-2">
                            <button
                                type="submit"
                                className="rounded bg-harvest-amber px-4 py-2 font-body text-label-lg text-on-harvest-amber"
                            >
                                Simpan Deadline
                            </button>
                            <button
                                type="button"
                                onClick={() => setExtendOpen(false)}
                                className="rounded border border-card-border px-4 py-2 font-body text-label-lg"
                            >
                                Batal
                            </button>
                        </div>
                    </form>
                ) : null}

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
                    <div className="lg:col-span-8">
                        <ParticipantTable participants={participants} />
                    </div>
                    <div className="flex flex-col gap-4 lg:col-span-4">
                        <ShippingSummaryCard
                            summary={shippingSummary}
                            percent={pool.supplierShippingSharePercent}
                        />
                        <ActivityTimeline activities={activities} />
                    </div>
                </div>
            </SupplierLayout>
        </>
    );
}
