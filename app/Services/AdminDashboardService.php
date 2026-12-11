<?php

namespace App\Services;

use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\PayoutStatus;
use App\Enums\PoolStatus;
use App\Enums\RefundStatus;
use App\Enums\VerificationStatus;
use App\Models\Delivery;
use App\Models\Notification;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use App\Models\Refund;
use App\Models\Supplier;
use App\Models\SupplierPayout;
use App\Models\User;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;

class AdminDashboardService
{
    /**
     * @return array<string, mixed>
     */
    public function build(string $range, User $admin): array
    {
        $window = $this->resolveWindow($range);

        $currentTransactions = $this->paidTransactionSum($window['start'], $window['end']);
        $previousTransactions = $this->paidTransactionSum($window['previousStart'], $window['previousEnd']);

        $currentUsers = User::query()
            ->whereBetween('created_at', [$window['start'], $window['end']])
            ->count();
        $previousUsers = User::query()
            ->whereBetween('created_at', [$window['previousStart'], $window['previousEnd']])
            ->count();

        $poolStatus = $this->poolStatusBreakdown();
        $orderDistribution = $this->orderDistributionBreakdown($window);

        return [
            'range' => $range,
            'rangeLabel' => $window['label'],
            'notificationCount' => Notification::query()
                ->where('user_id', $admin->id)
                ->where('is_read', false)
                ->count(),
            'statCards' => [
                [
                    'title' => 'Total Pengguna',
                    'value' => number_format(User::query()->count(), 0, ',', '.'),
                    'iconKey' => 'users',
                    'iconTone' => 'primary',
                    'trend' => $this->trendFor($currentUsers, $previousUsers),
                ],
                [
                    'title' => 'Supplier Terverifikasi',
                    'value' => number_format(
                        Supplier::query()->where('verification_status', VerificationStatus::Verified)->count(),
                        0,
                        ',',
                        '.',
                    ),
                    'iconKey' => 'supplier',
                    'iconTone' => 'positive',
                    'trend' => null,
                ],
                [
                    'title' => 'Pool Aktif',
                    'value' => number_format(
                        Pool::query()->whereIn('status', [PoolStatus::Open, PoolStatus::MoqReached])->count(),
                        0,
                        ',',
                        '.',
                    ),
                    'iconKey' => 'pool',
                    'iconTone' => 'primary',
                    'trend' => null,
                ],
                [
                    'title' => 'Nilai Transaksi',
                    'value' => $this->formatCompactRupiah($currentTransactions),
                    'iconKey' => 'transaction',
                    'iconTone' => 'primary',
                    'trend' => $this->trendFor($currentTransactions, $previousTransactions),
                ],
                [
                    'title' => 'Refund Diproses',
                    'value' => number_format(
                        Refund::query()->whereIn('refund_status', [RefundStatus::Pending, RefundStatus::Processing])->count(),
                        0,
                        ',',
                        '.',
                    ),
                    'iconKey' => 'refund',
                    'iconTone' => 'negative',
                    'trend' => null,
                ],
                [
                    'title' => 'Payout Menunggu',
                    'value' => number_format(
                        SupplierPayout::query()->where('payout_status', PayoutStatus::Pending)->count(),
                        0,
                        ',',
                        '.',
                    ),
                    'iconKey' => 'payout',
                    'iconTone' => 'primary',
                    'trend' => null,
                ],
            ],
            'transactionTrend' => $this->transactionTrend($window),
            'poolStatus' => $poolStatus['data'],
            'poolStatusTotal' => $poolStatus['total'],
            'orderDistribution' => $orderDistribution['data'],
            'orderDistributionTotal' => $orderDistribution['total'],
            'attentionItems' => $this->attentionItems(),
            'recentActivities' => $this->recentActivities(),
        ];
    }

    /**
     * @return array{start: CarbonImmutable, end: CarbonImmutable, previousStart: CarbonImmutable, previousEnd: CarbonImmutable, label: string}
     */
    private function resolveWindow(string $range): array
    {
        $now = CarbonImmutable::now();

        [$start, $label] = match ($range) {
            '7d' => [$now->subDays(6)->startOfDay(), '7 hari terakhir'],
            'month' => [$now->startOfMonth(), 'Bulan ini'],
            default => [$now->subDays(29)->startOfDay(), '30 hari terakhir'],
        };

        $days = (int) $start->diffInDays($now) + 1;
        $previousEnd = $start->subSecond();
        $previousStart = $previousEnd->subDays($days - 1)->startOfDay();

        return [
            'start' => $start,
            'end' => $now,
            'previousStart' => $previousStart,
            'previousEnd' => $previousEnd,
            'label' => $label,
        ];
    }

    private function paidTransactionSum(CarbonImmutable $start, CarbonImmutable $end): float
    {
        // Nilai float ini hanya untuk KPI/grafik; jangan gunakan untuk hitungan uang aktual atau penyimpanan.
        return (float) PoolParticipantTransaction::query()
            ->where('payment_status', PaymentStatus::Paid)
            ->whereBetween('paid_at', [$start, $end])
            ->sum('amount');
    }

    /**
     * @param  array{start: CarbonImmutable, end: CarbonImmutable}  $window
     * @return list<array{label: string, value: float}>
     */
    private function transactionTrend(array $window): array
    {
        $totals = PoolParticipantTransaction::query()
            ->where('payment_status', PaymentStatus::Paid)
            ->whereBetween('paid_at', [$window['start'], $window['end']])
            ->selectRaw('DATE(paid_at) as day, SUM(amount) as total')
            ->groupBy('day')
            ->pluck('total', 'day');

        // Konversi float di bawah hanya untuk angka grafik; jangan gunakan sebagai nilai transaksi aktual.
        $points = [];
        $cursor = $window['start']->startOfDay();
        $last = $window['end']->startOfDay();

        while ($cursor->lessThanOrEqualTo($last)) {
            $key = $cursor->toDateString();

            $points[] = [
                'label' => $cursor->locale('id')->translatedFormat('d M'),
                'value' => round(((float) ($totals[$key] ?? 0)) / 1_000_000, 2),
            ];

            $cursor = $cursor->addDay();
        }

        return $points;
    }

    /**
     * @return array{value: string, direction: 'up'|'down', tone: 'positive'|'negative'|'neutral'}|null
     */
    private function trendFor(float|int $current, float|int $previous): ?array
    {
        if ($previous <= 0) {
            return null;
        }

        $percent = round((($current - $previous) / $previous) * 100, 1);

        return [
            'value' => ($percent > 0 ? '+' : '').number_format($percent, 1, ',', '.').'%',
            'direction' => $percent < 0 ? 'down' : 'up',
            'tone' => $percent > 0 ? 'positive' : ($percent < 0 ? 'negative' : 'neutral'),
        ];
    }

    private function formatCompactRupiah(float $amount): string
    {
        // Nilai float ini khusus format ringkas untuk tampilan; jangan gunakan dalam perhitungan finansial.
        if ($amount >= 1_000_000_000) {
            return 'Rp '.number_format($amount / 1_000_000_000, 1, ',', '.').' M';
        }

        if ($amount >= 1_000_000) {
            return 'Rp '.number_format($amount / 1_000_000, 1, ',', '.').' jt';
        }

        if ($amount >= 1_000) {
            return 'Rp '.number_format($amount / 1_000, 1, ',', '.').' rb';
        }

        return 'Rp '.number_format($amount, 0, ',', '.');
    }

    /**
     * @return array{data: list<array{label: string, value: int, color: string}>, total: int}
     */
    private function poolStatusBreakdown(): array
    {
        $counts = Pool::query()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $sum = static fn (array $statuses): int => (int) collect($statuses)
            ->sum(static fn (PoolStatus $status): int => (int) ($counts[$status->value] ?? 0));

        $data = [
            ['label' => 'Aktif', 'value' => $sum([PoolStatus::Open]), 'color' => '#D97706'],
            ['label' => 'MOQ Tercapai', 'value' => $sum([PoolStatus::MoqReached]), 'color' => '#15803D'],
            ['label' => 'Diproses', 'value' => $sum([PoolStatus::Locked, PoolStatus::Processing]), 'color' => '#1E40AF'],
            ['label' => 'Selesai', 'value' => $sum([PoolStatus::Completed]), 'color' => '#78350F'],
            ['label' => 'Berakhir / Gagal', 'value' => $sum([PoolStatus::Expired, PoolStatus::Canceled]), 'color' => '#B91C1C'],
        ];

        return ['data' => $data, 'total' => (int) $counts->sum()];
    }

    /**
     * @param  array{start: CarbonImmutable, end: CarbonImmutable}  $window
     * @return array{data: list<array{label: string, value: int, color: string, tone?: string}>, total: int}
     */
    private function orderDistributionBreakdown(array $window): array
    {
        $counts = PoolParticipant::query()
            ->whereBetween('joined_at', [$window['start'], $window['end']])
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $sum = static fn (array $statuses): int => (int) collect($statuses)
            ->sum(static fn (ParticipantStatus $status): int => (int) ($counts[$status->value] ?? 0));

        $data = [
            ['label' => 'Selesai', 'value' => $sum([ParticipantStatus::Completed]), 'color' => '#15803D'],
            ['label' => 'Diproses', 'value' => $sum([ParticipantStatus::Paid, ParticipantStatus::Fulfilling]), 'color' => '#1E40AF'],
            ['label' => 'Menunggu Bayar', 'value' => $sum([ParticipantStatus::PendingPayment]), 'color' => '#D97706'],
            [
                'label' => 'Refund / Gagal',
                'value' => $sum([
                    ParticipantStatus::DeliveryIssue,
                    ParticipantStatus::RefundPending,
                    ParticipantStatus::Refunded,
                    ParticipantStatus::Cancelled,
                ]),
                'color' => '#B91C1C',
                'tone' => 'danger',
            ],
        ];

        return ['data' => $data, 'total' => (int) $counts->sum()];
    }

    /**
     * @return list<array{id: string, description: string, actionLabel: string, actionTone: string}>
     */
    private function attentionItems(): array
    {
        $items = [];

        $pendingSuppliers = Supplier::query()
            ->where('verification_status', VerificationStatus::Pending)
            ->count();

        if ($pendingSuppliers > 0) {
            $items[] = [
                'id' => 'supplier-verification',
                'description' => $pendingSuppliers.' supplier menunggu verifikasi',
                'actionLabel' => 'Tinjau',
                'actionTone' => 'primary',
            ];
        }

        $failedRefunds = Refund::query()
            ->where('refund_status', RefundStatus::Failed)
            ->count();

        if ($failedRefunds > 0) {
            $items[] = [
                'id' => 'refund-failed',
                'description' => $failedRefunds.' refund gagal diproses',
                'actionLabel' => 'Lihat',
                'actionTone' => 'secondary',
            ];
        }

        $failedPayouts = SupplierPayout::query()
            ->where('payout_status', PayoutStatus::Failed)
            ->count();

        if ($failedPayouts > 0) {
            $items[] = [
                'id' => 'payout-failed',
                'description' => $failedPayouts.' payout gagal',
                'actionLabel' => 'Lihat',
                'actionTone' => 'secondary',
            ];
        }

        $expiredPools = Pool::query()
            ->where('status', PoolStatus::Expired)
            ->whereColumn('current_quantity', '<', 'min_quantity')
            ->count();

        if ($expiredPools > 0) {
            $items[] = [
                'id' => 'pool-deadline',
                'description' => $expiredPools.' pool lewat deadline sebelum MOQ',
                'actionLabel' => 'Pantau',
                'actionTone' => 'secondary',
            ];
        }

        return $items;
    }

    /**
     * @return list<array{id: string, title: string, description: string, iconKey: string, tone: string, time: string}>
     */
    private function recentActivities(): array
    {
        /** @var Collection<int, array{id: string, title: string, description: string, iconKey: string, tone: string, at: CarbonInterface}> $activities */
        $activities = collect();

        Pool::query()
            ->with(['product.supplier'])
            ->latest('created_at')
            ->limit(5)
            ->get()
            ->each(function (Pool $pool) use ($activities): void {
                $activities->push([
                    'id' => 'pool-'.$pool->id,
                    'title' => 'Pool dibuat: '.$pool->title,
                    'description' => $pool->product->supplier->business_name
                        .' • Target '.number_format($pool->target_quantity, 0, ',', '.')
                        .' '.$pool->product->unit,
                    'iconKey' => 'pool',
                    'tone' => 'primary',
                    'at' => $pool->created_at,
                ]);
            });

        PoolParticipantTransaction::query()
            ->with(['participant.customer'])
            ->where('payment_status', PaymentStatus::Paid)
            ->whereNotNull('paid_at')
            ->latest('paid_at')
            ->limit(5)
            ->get()
            ->each(function (PoolParticipantTransaction $transaction) use ($activities): void {
                $activities->push([
                    'id' => 'payment-'.$transaction->id,
                    'title' => 'Pembayaran berhasil: '.$transaction->transaction_code,
                    'description' => $transaction->participant->customer->full_name
                        .' • '.$this->formatCompactRupiah((float) $transaction->amount),
                    'iconKey' => 'payment',
                    'tone' => 'positive',
                    'at' => $transaction->paid_at,
                ]);
            });

        Delivery::query()
            ->with(['participant.customer'])
            ->where('delivery_status', DeliveryStatus::Failed)
            ->whereNotNull('failed_at')
            ->latest('failed_at')
            ->limit(5)
            ->get()
            ->each(function (Delivery $delivery) use ($activities): void {
                $activities->push([
                    'id' => 'shipment-'.$delivery->id,
                    'title' => 'Pengiriman gagal: '.($delivery->tracking_number ?? 'tanpa resi'),
                    'description' => 'Percobaan ke-'.$delivery->attempt_number
                        .' • '.$delivery->participant->customer->full_name,
                    'iconKey' => 'shipment',
                    'tone' => 'negative',
                    'at' => $delivery->failed_at,
                ]);
            });

        Refund::query()
            ->where('refund_status', RefundStatus::Completed)
            ->whereNotNull('completed_at')
            ->latest('completed_at')
            ->limit(5)
            ->get()
            ->each(function (Refund $refund) use ($activities): void {
                $activities->push([
                    'id' => 'refund-'.$refund->id,
                    'title' => 'Refund selesai: '.$refund->refund_code,
                    'description' => $this->formatCompactRupiah((float) $refund->refund_amount)
                        .' dikembalikan ke customer',
                    'iconKey' => 'refund',
                    'tone' => 'positive',
                    'at' => $refund->completed_at,
                ]);
            });

        return $activities
            ->sortByDesc('at')
            ->take(5)
            ->map(function (array $activity): array {
                /** @var CarbonInterface $at */
                $at = $activity['at'];

                return [
                    'id' => $activity['id'],
                    'title' => $activity['title'],
                    'description' => $activity['description'],
                    'iconKey' => $activity['iconKey'],
                    'tone' => $activity['tone'],
                    'time' => $at->locale('id')->diffForHumans(),
                ];
            })
            ->values()
            ->all();
    }
}
