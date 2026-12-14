<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\DeliveryStatus;
use App\Enums\PaymentStatus;
use App\Enums\PayoutStatus;
use App\Enums\PoolStatus;
use App\Enums\RefundStatus;
use App\Enums\VerificationStatus;
use App\Models\Delivery;
use App\Models\Notification;
use App\Models\Pool;
use App\Models\PoolParticipantTransaction;
use App\Models\Refund;
use App\Models\Supplier;
use App\Models\SupplierPayout;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use InvalidArgumentException;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminOperationalMonitoringService
{
    private const int PER_PAGE = 10;

    /**
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    public function build(array $filters, User $admin): array
    {
        return [
            'pools' => $this->poolsQuery($filters)
                ->orderByDesc('start_at')
                ->orderByDesc('id')
                ->paginate(self::PER_PAGE, ['*'], 'pools_page')
                ->withQueryString()
                ->through(fn (Pool $pool): array => $this->poolData($pool)),
            'transactions' => $this->transactionsQuery($filters)
                ->orderByDesc('created_at')
                ->orderByDesc('id')
                ->paginate(self::PER_PAGE, ['*'], 'transactions_page')
                ->withQueryString()
                ->through(fn (PoolParticipantTransaction $transaction): array => $this->transactionData($transaction)),
            'deliveries' => $this->deliveriesQuery($filters)
                ->orderByDesc('created_at')
                ->orderByDesc('id')
                ->paginate(self::PER_PAGE, ['*'], 'deliveries_page')
                ->withQueryString()
                ->through(fn (Delivery $delivery): array => $this->deliveryData($delivery)),
            'refunds' => $this->refundsQuery($filters)
                ->orderByDesc('requested_at')
                ->orderByDesc('id')
                ->paginate(self::PER_PAGE, ['*'], 'refunds_page')
                ->withQueryString()
                ->through(fn (Refund $refund): array => $this->refundData($refund)),
            'payouts' => $this->payoutsQuery($filters)
                ->orderByDesc('requested_at')
                ->orderByDesc('id')
                ->paginate(self::PER_PAGE, ['*'], 'payouts_page')
                ->withQueryString()
                ->through(fn (SupplierPayout $payout): array => $this->payoutData($payout)),
            'filters' => $this->normalizeFilters($filters),
            'poolStats' => $this->poolStats(),
            'anomalies' => $this->anomalyCounts(),
            'notificationCount' => Notification::query()
                ->where('user_id', $admin->id)
                ->where('is_read', false)
                ->count(),
            'pendingSupplierCount' => Supplier::query()
                ->where('verification_status', VerificationStatus::Pending)
                ->count(),
        ];
    }

    /**
     * @param  array<string, mixed>  $filters
     */
    public function exportCsv(string $section, array $filters): StreamedResponse
    {
        $filename = 'monitoring-'.$section.'.csv';
        $headers = $this->csvHeaders($section);

        return response()->streamDownload(function () use ($section, $filters, $headers): void {
            $stream = fopen('php://output', 'wb');

            if ($stream === false) {
                throw new RuntimeException('CSV output stream could not be opened.');
            }

            fwrite($stream, "\xEF\xBB\xBF");
            fputcsv($stream, $headers, ',', '"', '', "\r\n");

            foreach ($this->orderedQueryForSection($section, $filters)->lazy(500) as $record) {
                fputcsv($stream, $this->csvRow($record), ',', '"', '', "\r\n");
            }

            fclose($stream);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return Builder<Pool>|Builder<PoolParticipantTransaction>|Builder<Delivery>|Builder<Refund>|Builder<SupplierPayout>
     */
    private function queryForSection(string $section, array $filters): Builder
    {
        return match ($section) {
            'pools' => $this->poolsQuery($filters),
            'transactions' => $this->transactionsQuery($filters),
            'deliveries' => $this->deliveriesQuery($filters),
            'refunds' => $this->refundsQuery($filters),
            'payouts' => $this->payoutsQuery($filters),
            default => throw new InvalidArgumentException('Unsupported operational section.'),
        };
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return Builder<Pool>
     */
    private function poolsQuery(array $filters): Builder
    {
        $query = Pool::query()->with([
            'product:id,supplier_id,name,unit',
            'product.supplier:id,business_name',
        ]);

        $this->applyFilters($query, 'pools', $filters);

        return $query;
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return Builder<PoolParticipantTransaction>
     */
    private function transactionsQuery(array $filters): Builder
    {
        $query = PoolParticipantTransaction::query()->with([
            'participant:id,customer_id,pool_id',
            'participant.customer:id,full_name',
            'participant.pool:id,title',
        ]);

        $this->applyFilters($query, 'transactions', $filters);

        return $query;
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return Builder<Delivery>
     */
    private function deliveriesQuery(array $filters): Builder
    {
        $query = Delivery::query()->with([
            'participant:id,customer_id,pool_id',
            'participant.customer:id,full_name',
            'participant.pool:id,title',
            'courier:id,courier_name',
        ]);

        $this->applyFilters($query, 'deliveries', $filters);

        return $query;
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return Builder<Refund>
     */
    private function refundsQuery(array $filters): Builder
    {
        $query = Refund::query()->with([
            'participant:id,customer_id,pool_id',
            'participant.customer:id,full_name',
            'participant.pool:id,title',
        ]);

        $this->applyFilters($query, 'refunds', $filters);

        return $query;
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return Builder<SupplierPayout>
     */
    private function payoutsQuery(array $filters): Builder
    {
        $query = SupplierPayout::query()->with([
            'supplier:id,business_name',
            'pool:id,title',
        ]);

        $this->applyFilters($query, 'payouts', $filters);

        return $query;
    }

    /**
     * @template TModel of Model
     *
     * @param  Builder<TModel>  $query
     * @param  array<string, mixed>  $filters
     */
    private function applyFilters(Builder $query, string $section, array $filters): void
    {
        $this->applySearch($query, $section, trim((string) ($filters['search'] ?? '')));
        $this->applyDateFilters($query, $section, $filters);
        $this->applyStatusFilter($query, $section, $filters);
    }

    /**
     * @template TModel of Model
     *
     * @param  Builder<TModel>  $query
     */
    private function applySearch(Builder $query, string $section, string $search): void
    {
        if ($search === '') {
            return;
        }

        $pattern = "%{$search}%";

        $query->where(function (Builder $searchQuery) use ($pattern, $section): void {
            match ($section) {
                'pools' => $searchQuery
                    ->whereLike('title', $pattern)
                    ->orWhereHas('product', static function (Builder $productQuery) use ($pattern): void {
                        $productQuery->whereLike('name', $pattern)
                            ->orWhereHas('supplier', static function (Builder $supplierQuery) use ($pattern): void {
                                $supplierQuery->whereLike('business_name', $pattern);
                            });
                    }),
                'transactions' => $searchQuery
                    ->whereLike('transaction_code', $pattern)
                    ->orWhereHas('participant.customer', static function (Builder $customerQuery) use ($pattern): void {
                        $customerQuery->whereLike('full_name', $pattern);
                    })
                    ->orWhereHas('participant.pool', static function (Builder $poolQuery) use ($pattern): void {
                        $poolQuery->whereLike('title', $pattern);
                    }),
                'deliveries' => $searchQuery
                    ->whereLike('tracking_number', $pattern)
                    ->orWhereHas('courier', static function (Builder $courierQuery) use ($pattern): void {
                        $courierQuery->whereLike('courier_name', $pattern);
                    })
                    ->orWhereHas('participant.customer', static function (Builder $customerQuery) use ($pattern): void {
                        $customerQuery->whereLike('full_name', $pattern);
                    })
                    ->orWhereHas('participant.pool', static function (Builder $poolQuery) use ($pattern): void {
                        $poolQuery->whereLike('title', $pattern);
                    }),
                'refunds' => $searchQuery
                    ->whereLike('refund_code', $pattern)
                    ->orWhereHas('participant.customer', static function (Builder $customerQuery) use ($pattern): void {
                        $customerQuery->whereLike('full_name', $pattern);
                    })
                    ->orWhereHas('participant.pool', static function (Builder $poolQuery) use ($pattern): void {
                        $poolQuery->whereLike('title', $pattern);
                    }),
                'payouts' => $searchQuery
                    ->whereLike('payout_code', $pattern)
                    ->orWhereHas('supplier', static function (Builder $supplierQuery) use ($pattern): void {
                        $supplierQuery->whereLike('business_name', $pattern);
                    })
                    ->orWhereHas('pool', static function (Builder $poolQuery) use ($pattern): void {
                        $poolQuery->whereLike('title', $pattern);
                    }),
                default => throw new InvalidArgumentException('Unsupported operational section.'),
            };
        });
    }

    /**
     * @template TModel of Model
     *
     * @param  Builder<TModel>  $query
     * @param  array<string, mixed>  $filters
     */
    private function applyDateFilters(Builder $query, string $section, array $filters): void
    {
        $dateColumn = match ($section) {
            'pools' => 'start_at',
            'transactions', 'deliveries' => 'created_at',
            'refunds', 'payouts' => 'requested_at',
            default => throw new InvalidArgumentException('Unsupported operational section.'),
        };
        $dateFrom = $filters['date_from'] ?? null;
        $dateTo = $filters['date_to'] ?? null;

        if (is_string($dateFrom) && $dateFrom !== '') {
            $query->whereDate($dateColumn, '>=', $dateFrom);
        }

        if (is_string($dateTo) && $dateTo !== '') {
            $query->whereDate($dateColumn, '<=', $dateTo);
        }
    }

    /**
     * @template TModel of Model
     *
     * @param  Builder<TModel>  $query
     * @param  array<string, mixed>  $filters
     */
    private function applyStatusFilter(Builder $query, string $section, array $filters): void
    {
        [$filter, $column] = match ($section) {
            'pools' => ['pool_status', 'status'],
            'transactions' => ['transaction_status', 'payment_status'],
            'deliveries' => ['delivery_status', 'delivery_status'],
            'refunds' => ['refund_status', 'refund_status'],
            'payouts' => ['payout_status', 'payout_status'],
            default => throw new InvalidArgumentException('Unsupported operational section.'),
        };
        $status = $filters[$filter] ?? null;

        if (is_string($status) && $status !== '') {
            $query->where($column, $status);
        }
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return array<string, string>
     */
    private function normalizeFilters(array $filters): array
    {
        return [
            'search' => trim((string) ($filters['search'] ?? '')),
            'dateFrom' => (string) ($filters['date_from'] ?? ''),
            'dateTo' => (string) ($filters['date_to'] ?? ''),
            'poolStatus' => (string) ($filters['pool_status'] ?? ''),
            'transactionStatus' => (string) ($filters['transaction_status'] ?? ''),
            'deliveryStatus' => (string) ($filters['delivery_status'] ?? ''),
            'refundStatus' => (string) ($filters['refund_status'] ?? ''),
            'payoutStatus' => (string) ($filters['payout_status'] ?? ''),
        ];
    }

    /** @return array{total: int, active: int, moqReached: int, endedOrCanceled: int} */
    private function poolStats(): array
    {
        $counts = Pool::query()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        return [
            'total' => (int) $counts->sum(),
            'active' => (int) ($counts[PoolStatus::Open->value] ?? 0),
            'moqReached' => (int) ($counts[PoolStatus::MoqReached->value] ?? 0),
            'endedOrCanceled' => (int) ($counts[PoolStatus::Expired->value] ?? 0)
                + (int) ($counts[PoolStatus::Canceled->value] ?? 0),
        ];
    }

    /** @return array{failedTransactions: int, failedDeliveries: int, failedRefunds: int, failedPayouts: int} */
    private function anomalyCounts(): array
    {
        return [
            'failedTransactions' => PoolParticipantTransaction::query()
                ->where('payment_status', PaymentStatus::Failed)
                ->count(),
            'failedDeliveries' => Delivery::query()
                ->where('delivery_status', DeliveryStatus::Failed)
                ->count(),
            'failedRefunds' => Refund::query()
                ->where('refund_status', RefundStatus::Failed)
                ->count(),
            'failedPayouts' => SupplierPayout::query()
                ->where('payout_status', PayoutStatus::Failed)
                ->count(),
        ];
    }

    /** @return array<string, mixed> */
    private function poolData(Pool $pool): array
    {
        $attributes = $pool->toArray();
        $product = $this->nestedArray($attributes, 'product');
        $supplier = $this->nestedArray($product, 'supplier');

        return [
            'id' => $this->stringValue($attributes, 'id'),
            'title' => $this->stringValue($attributes, 'title'),
            'productName' => $this->stringValue($product, 'name'),
            'supplierName' => $this->stringValue($supplier, 'business_name'),
            'currentQuantity' => $this->integerValue($attributes, 'current_quantity'),
            'targetQuantity' => $this->integerValue($attributes, 'target_quantity'),
            'minQuantity' => $this->integerValue($attributes, 'min_quantity'),
            'unit' => $this->stringValue($product, 'unit'),
            'deadline' => $this->stringValue($attributes, 'deadline'),
            'status' => $this->stringValue($attributes, 'status'),
        ];
    }

    /** @return array<string, mixed> */
    private function transactionData(PoolParticipantTransaction $transaction): array
    {
        $attributes = $transaction->toArray();
        $participant = $this->nestedArray($attributes, 'participant');
        $customer = $this->nestedArray($participant, 'customer');
        $pool = $this->nestedArray($participant, 'pool');
        $amount = $this->stringValue($attributes, 'amount');
        $occurredAt = $this->nullableStringValue($attributes, 'paid_at')
            ?? $this->nullableStringValue($attributes, 'failed_at')
            ?? $this->nullableStringValue($attributes, 'created_at');

        return [
            'id' => $this->stringValue($attributes, 'id'),
            'code' => $this->stringValue($attributes, 'transaction_code'),
            'customerName' => $this->stringValue($customer, 'full_name'),
            'poolTitle' => $this->stringValue($pool, 'title'),
            'attemptNumber' => $this->integerValue($attributes, 'attempt_number'),
            'paymentMethod' => $this->stringValue($attributes, 'payment_method'),
            'amount' => $amount,
            'amountLabel' => $this->formatRupiah($amount),
            'status' => $this->stringValue($attributes, 'payment_status'),
            'occurredAt' => $occurredAt,
        ];
    }

    /** @return array<string, mixed> */
    private function deliveryData(Delivery $delivery): array
    {
        $attributes = $delivery->toArray();
        $participant = $this->nestedArray($attributes, 'participant');
        $customer = $this->nestedArray($participant, 'customer');
        $pool = $this->nestedArray($participant, 'pool');
        $courier = $this->nestedArray($attributes, 'courier');

        return [
            'id' => $this->stringValue($attributes, 'id'),
            'customerName' => $this->stringValue($customer, 'full_name'),
            'poolTitle' => $this->stringValue($pool, 'title'),
            'courierName' => $this->stringValue($courier, 'courier_name'),
            'trackingNumber' => $this->nullableStringValue($attributes, 'tracking_number'),
            'attemptNumber' => $this->integerValue($attributes, 'attempt_number'),
            'status' => $this->stringValue($attributes, 'delivery_status'),
            'failedAt' => $this->nullableStringValue($attributes, 'failed_at'),
            'retryDecisionDeadline' => $this->nullableStringValue($attributes, 'retry_decision_deadline'),
        ];
    }

    /** @return array<string, mixed> */
    private function refundData(Refund $refund): array
    {
        $attributes = $refund->toArray();
        $participant = $this->nestedArray($attributes, 'participant');
        $customer = $this->nestedArray($participant, 'customer');
        $pool = $this->nestedArray($participant, 'pool');
        $subtotal = $this->stringValue($attributes, 'refund_subtotal');
        $shippingAmount = $this->stringValue($attributes, 'refund_shipping_amount');
        $amount = $this->stringValue($attributes, 'refund_amount');

        return [
            'id' => $this->stringValue($attributes, 'id'),
            'code' => $this->stringValue($attributes, 'refund_code'),
            'customerName' => $this->stringValue($customer, 'full_name'),
            'poolTitle' => $this->stringValue($pool, 'title'),
            'refundSubtotal' => $subtotal,
            'refundSubtotalLabel' => $this->formatRupiah($subtotal),
            'refundShippingAmount' => $shippingAmount,
            'refundShippingAmountLabel' => $this->formatRupiah($shippingAmount),
            'refundAmount' => $amount,
            'refundAmountLabel' => $this->formatRupiah($amount),
            'status' => $this->stringValue($attributes, 'refund_status'),
            'requestedAt' => $this->stringValue($attributes, 'requested_at'),
        ];
    }

    /** @return array<string, mixed> */
    private function payoutData(SupplierPayout $payout): array
    {
        $attributes = $payout->toArray();
        $supplier = $this->nestedArray($attributes, 'supplier');
        $pool = $this->nestedArray($attributes, 'pool');
        $accountIdentifier = $this->stringValue($attributes, 'account_identifier_snapshot');
        $amount = $this->stringValue($attributes, 'amount');

        return [
            'id' => $this->stringValue($attributes, 'id'),
            'code' => $this->stringValue($attributes, 'payout_code'),
            'supplierName' => $this->stringValue($supplier, 'business_name'),
            'poolTitle' => $this->stringValue($pool, 'title'),
            'providerName' => $this->stringValue($attributes, 'provider_name_snapshot'),
            'accountIdentifier' => '•••• '.mb_substr($accountIdentifier, -4),
            'amount' => $amount,
            'amountLabel' => $this->formatRupiah($amount),
            'status' => $this->stringValue($attributes, 'payout_status'),
            'requestedAt' => $this->stringValue($attributes, 'requested_at'),
        ];
    }

    /**
     * @param  array<string, mixed>  $attributes
     * @return array<string, mixed>
     */
    private function nestedArray(array $attributes, string $key): array
    {
        $value = $attributes[$key] ?? null;

        return is_array($value) ? $value : [];
    }

    /** @param array<string, mixed> $attributes */
    private function stringValue(array $attributes, string $key): string
    {
        $value = $attributes[$key] ?? null;

        return is_scalar($value) ? (string) $value : '';
    }

    /** @param array<string, mixed> $attributes */
    private function nullableStringValue(array $attributes, string $key): ?string
    {
        $value = $attributes[$key] ?? null;

        return is_scalar($value) ? (string) $value : null;
    }

    /** @param array<string, mixed> $attributes */
    private function integerValue(array $attributes, string $key): int
    {
        $value = $attributes[$key] ?? null;

        return is_numeric($value) ? (int) $value : 0;
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return Builder<Pool>|Builder<PoolParticipantTransaction>|Builder<Delivery>|Builder<Refund>|Builder<SupplierPayout>
     */
    private function orderedQueryForSection(string $section, array $filters): Builder
    {
        $query = $this->queryForSection($section, $filters);

        match ($section) {
            'pools' => $query->orderByDesc('start_at')->orderByDesc('id'),
            'transactions', 'deliveries' => $query->orderByDesc('created_at')->orderByDesc('id'),
            'refunds', 'payouts' => $query->orderByDesc('requested_at')->orderByDesc('id'),
            default => throw new InvalidArgumentException('Unsupported operational section.'),
        };

        return $query;
    }

    /** @return list<string> */
    private function csvHeaders(string $section): array
    {
        return match ($section) {
            'pools' => ['Judul Pool', 'Produk', 'Supplier', 'Progres', 'Target', 'MOQ', 'Satuan', 'Deadline', 'Status'],
            'transactions' => ['Kode Transaksi', 'Customer', 'Pool', 'Percobaan', 'Metode', 'Jumlah (Rp)', 'Status', 'Waktu'],
            'deliveries' => ['Customer', 'Pool', 'Kurir', 'Nomor Resi', 'Percobaan', 'Status', 'Gagal pada', 'Batas keputusan kirim ulang'],
            'refunds' => ['Kode Refund', 'Customer', 'Pool', 'Subtotal Produk (Rp)', 'Ongkir Refund (Rp)', 'Total Refund (Rp)', 'Status', 'Diminta pada'],
            'payouts' => ['Kode Payout', 'Supplier', 'Pool', 'Provider', 'Rekening', 'Jumlah (Rp)', 'Status', 'Diminta pada'],
            default => throw new InvalidArgumentException('Unsupported operational section.'),
        };
    }

    /**
     * @return list<string|int>
     */
    private function csvRow(Model $record): array
    {
        return match (true) {
            $record instanceof Pool => $this->poolCsvRow($this->poolData($record)),
            $record instanceof PoolParticipantTransaction => $this->transactionCsvRow($this->transactionData($record)),
            $record instanceof Delivery => $this->deliveryCsvRow($this->deliveryData($record)),
            $record instanceof Refund => $this->refundCsvRow($this->refundData($record)),
            $record instanceof SupplierPayout => $this->payoutCsvRow($this->payoutData($record)),
            default => throw new InvalidArgumentException('Unsupported operational record.'),
        };
    }

    /**
     * @param  array<string, mixed>  $pool
     * @return list<string|int>
     */
    private function poolCsvRow(array $pool): array
    {
        return [
            $this->csvText($this->stringValue($pool, 'title')),
            $this->csvText($this->stringValue($pool, 'productName')),
            $this->csvText($this->stringValue($pool, 'supplierName')),
            $this->integerValue($pool, 'currentQuantity'),
            $this->integerValue($pool, 'targetQuantity'),
            $this->integerValue($pool, 'minQuantity'),
            $this->csvText($this->stringValue($pool, 'unit')),
            $this->csvText($this->stringValue($pool, 'deadline')),
            $this->csvText($this->stringValue($pool, 'status')),
        ];
    }

    /**
     * @param  array<string, mixed>  $transaction
     * @return list<string|int>
     */
    private function transactionCsvRow(array $transaction): array
    {
        return [
            $this->csvText($this->stringValue($transaction, 'code')),
            $this->csvText($this->stringValue($transaction, 'customerName')),
            $this->csvText($this->stringValue($transaction, 'poolTitle')),
            $this->integerValue($transaction, 'attemptNumber'),
            $this->csvText($this->stringValue($transaction, 'paymentMethod')),
            $this->stringValue($transaction, 'amount'),
            $this->csvText($this->stringValue($transaction, 'status')),
            $this->csvText($this->nullableStringValue($transaction, 'occurredAt') ?? ''),
        ];
    }

    /**
     * @param  array<string, mixed>  $delivery
     * @return list<string|int>
     */
    private function deliveryCsvRow(array $delivery): array
    {
        return [
            $this->csvText($this->stringValue($delivery, 'customerName')),
            $this->csvText($this->stringValue($delivery, 'poolTitle')),
            $this->csvText($this->stringValue($delivery, 'courierName')),
            $this->csvText($this->nullableStringValue($delivery, 'trackingNumber') ?? ''),
            $this->integerValue($delivery, 'attemptNumber'),
            $this->csvText($this->stringValue($delivery, 'status')),
            $this->csvText($this->nullableStringValue($delivery, 'failedAt') ?? ''),
            $this->csvText($this->nullableStringValue($delivery, 'retryDecisionDeadline') ?? ''),
        ];
    }

    /**
     * @param  array<string, mixed>  $refund
     * @return list<string|int>
     */
    private function refundCsvRow(array $refund): array
    {
        return [
            $this->csvText($this->stringValue($refund, 'code')),
            $this->csvText($this->stringValue($refund, 'customerName')),
            $this->csvText($this->stringValue($refund, 'poolTitle')),
            $this->stringValue($refund, 'refundSubtotal'),
            $this->stringValue($refund, 'refundShippingAmount'),
            $this->stringValue($refund, 'refundAmount'),
            $this->csvText($this->stringValue($refund, 'status')),
            $this->csvText($this->stringValue($refund, 'requestedAt')),
        ];
    }

    /**
     * @param  array<string, mixed>  $payout
     * @return list<string|int>
     */
    private function payoutCsvRow(array $payout): array
    {
        return [
            $this->csvText($this->stringValue($payout, 'code')),
            $this->csvText($this->stringValue($payout, 'supplierName')),
            $this->csvText($this->stringValue($payout, 'poolTitle')),
            $this->csvText($this->stringValue($payout, 'providerName')),
            $this->csvText($this->stringValue($payout, 'accountIdentifier')),
            $this->stringValue($payout, 'amount'),
            $this->csvText($this->stringValue($payout, 'status')),
            $this->csvText($this->stringValue($payout, 'requestedAt')),
        ];
    }

    private function csvText(string $value): string
    {
        if (preg_match('/^[\t\r\n ]*[=+\-@]/u', $value) === 1) {
            return "'{$value}";
        }

        return $value;
    }

    private function formatRupiah(string $amount): string
    {
        // Konversi float ini hanya untuk tampilan tanpa pecahan; jangan gunakan hasilnya untuk hitungan uang aktual.
        return 'Rp '.number_format((float) $amount, 0, ',', '.');
    }
}
