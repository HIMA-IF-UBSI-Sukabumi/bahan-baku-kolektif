<?php

namespace App\Services;

use App\Enums\ParticipantStatus;
use App\Models\Customer;
use App\Models\Notification;
use App\Models\PoolParticipant;
use App\Models\User;
use DateTimeInterface;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Carbon;

final class CustomerNotificationService
{
    private const PAGE_SIZE = 15;

    /**
     * @param  array{category?: string, unread_only?: bool, page?: int}  $filters
     * @return array{notifications: LengthAwarePaginator, unreadCount: int, hasAny: bool}
     */
    public function index(Customer $customer, array $filters): array
    {
        $query = Notification::query()
            ->where('user_id', $customer->user_id)
            ->orderByDesc('created_at')
            ->orderByDesc('id');

        $category = $filters['category'] ?? 'all';

        if ($category !== 'all') {
            if ($category === 'pool') {
                $query->whereNotIn('notification_type', [
                    'DELIVERY_FAILED', 'DELIVERY_SHIPPED', 'DELIVERY_DELIVERED', 'RETRY_APPROVED',
                    'REFUND_CREATED', 'REFUND_COMPLETED',
                ]);
            } else {
                $query->whereIn('notification_type', $this->typesForCategory($category));
            }
        }

        if ($filters['unread_only'] ?? false) {
            $query->where('is_read', false);
        }

        $notifications = $query->paginate(self::PAGE_SIZE)->withQueryString();
        $notifications->setCollection(collect($this->formatNotifications($notifications->getCollection(), $customer)));

        return [
            'notifications' => $notifications,
            'unreadCount' => Notification::query()
                ->where('user_id', $customer->user_id)
                ->where('is_read', false)
                ->count(),
            'hasAny' => Notification::query()->where('user_id', $customer->user_id)->exists(),
        ];
    }

    /** @return list<array<string, mixed>> */
    public function recentNotifications(User $user): array
    {
        $customer = $user->customer;

        if (! $customer instanceof Customer) {
            return [];
        }

        $notifications = Notification::query()
            ->where('user_id', $user->getKey())
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(5)
            ->get();

        return $this->formatNotifications($notifications, $customer);
    }

    public function markRead(User $user, string $notificationId): void
    {
        $notification = Notification::query()
            ->where('user_id', $user->getKey())
            ->whereKey($notificationId)
            ->firstOrFail();

        if (! $notification->is_read) {
            $notification->update([
                'is_read' => true,
                'read_at' => now(),
            ]);
        }
    }

    public function markAllRead(User $user): void
    {
        Notification::query()
            ->where('user_id', $user->getKey())
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => now(),
            ]);
    }

    /**
     * @param  Collection<int, Notification>  $notifications
     * @return list<array<string, mixed>>
     */
    private function formatNotifications(Collection $notifications, Customer $customer): array
    {
        $poolIds = $notifications->pluck('pool_id')->filter()->unique()->values();
        $participants = PoolParticipant::query()
            ->where('customer_id', $customer->id)
            ->whereIn('pool_id', $poolIds)
            ->with(['pool.product', 'latestRefund'])
            ->orderByDesc('joined_at')
            ->get()
            ->unique('pool_id')
            ->keyBy('pool_id');

        $productIds = $participants->map(fn (PoolParticipant $participant): ?string => $participant->pool?->product_id)
            ->filter()
            ->unique()
            ->values();
        $reviewedProductIds = $customer->reviews()
            ->whereIn('product_id', $productIds)
            ->pluck('product_id')
            ->all();

        return $notifications->map(function (Notification $notification) use ($participants, $reviewedProductIds): array {
            $participant = $notification->pool_id === null ? null : $participants->get($notification->pool_id);
            $category = $this->categoryForType($notification->notification_type);
            $createdAt = $notification->created_at?->copy()->setTimezone(config('app.timezone'));
            $url = $this->targetUrl($notification->notification_type, $participant);
            $cta = $this->ctaFor($notification->notification_type, $participant, $reviewedProductIds);

            return [
                'id' => $notification->id,
                'title' => $notification->title,
                'message' => $notification->message,
                'type' => $notification->notification_type,
                'category' => $category,
                'isRead' => $notification->is_read,
                'createdAt' => $createdAt?->toIso8601String(),
                'timeGroup' => $createdAt === null ? 'Lebih lama' : $this->timeGroup($createdAt),
                'icon' => match ($notification->notification_type) {
                    'PAYMENT_SUCCESS', 'DELIVERY_DELIVERED' => 'check-circle',
                    'PAYMENT_FAILED', 'DELIVERY_FAILED', 'REFUND_FAILED' => 'alert-circle',
                    'PAYMENT_EXPIRED', 'RESERVATION_EXPIRING' => 'clock',
                    'DELIVERY_SHIPPED', 'RETRY_APPROVED' => 'truck',
                    'REFUND_CREATED', 'REFUND_COMPLETED' => 'wallet',
                    default => 'layers',
                },
                'tone' => match ($notification->notification_type) {
                    'PAYMENT_SUCCESS', 'DELIVERY_DELIVERED', 'REFUND_COMPLETED' => 'green',
                    'PAYMENT_FAILED', 'DELIVERY_FAILED', 'REFUND_FAILED' => 'red',
                    'DELIVERY_SHIPPED', 'RETRY_APPROVED' => 'blue',
                    default => 'amber',
                },
                'url' => $url,
                'cta' => $cta,
            ];
        })->values()->all();
    }

    private function targetUrl(string $type, ?PoolParticipant $participant): ?string
    {
        if (! $participant instanceof PoolParticipant) {
            return null;
        }

        if (str_starts_with($type, 'REFUND_')) {
            return $participant->latestRefund !== null
                ? route('customer.orders.refund', $participant)
                : route('customer.orders.show', $participant);
        }

        if (in_array($type, ['PAYMENT_SUCCESS', 'PAYMENT_FAILED', 'PAYMENT_EXPIRED', 'RESERVATION_EXPIRING'], true)
            && $participant->status === ParticipantStatus::PendingPayment) {
            return route('customer.orders.payment', $participant);
        }

        if (in_array($type, ['DELIVERY_FAILED', 'RETRY_APPROVED'], true)
            && $participant->status === ParticipantStatus::DeliveryIssue) {
            return route('customer.orders.delivery-retry', $participant);
        }

        return route('customer.orders.show', $participant);
    }

    /** @param  list<string>  $reviewedProductIds
     * @return array{label: string, url: string, tone: string}|null
     */
    private function ctaFor(string $type, ?PoolParticipant $participant, array $reviewedProductIds): ?array
    {
        if (! $participant instanceof PoolParticipant) {
            return null;
        }

        if (in_array($type, ['DELIVERY_FAILED', 'RETRY_APPROVED'], true)
            && $participant->status === ParticipantStatus::DeliveryIssue) {
            return [
                'label' => 'Lihat Keputusan',
                'url' => route('customer.orders.delivery-retry', $participant),
                'tone' => 'red',
            ];
        }

        if ($type === 'REFUND_FAILED') {
            return [
                'label' => 'Lihat Refund',
                'url' => route('customer.orders.refund', $participant),
                'tone' => 'red',
            ];
        }

        $productId = $participant->pool?->product_id;

        if ($type === 'DELIVERY_DELIVERED'
            && $participant->status === ParticipantStatus::Completed
            && $productId !== null
            && ! in_array($productId, $reviewedProductIds, true)) {
            return [
                'label' => 'Tulis Ulasan',
                'url' => route('customer.orders.review', $participant),
                'tone' => 'amber',
            ];
        }

        return null;
    }

    private function categoryForType(string $type): string
    {
        if (in_array($type, [
            'DELIVERY_FAILED', 'DELIVERY_SHIPPED', 'DELIVERY_DELIVERED', 'RETRY_APPROVED',
        ], true)) {
            return 'shipping';
        }

        if (in_array($type, ['REFUND_CREATED', 'REFUND_COMPLETED', 'REFUND_FAILED'], true)) {
            return 'refund';
        }

        return 'pool';
    }

    /** @return list<string> */
    private function typesForCategory(string $category): array
    {
        return match ($category) {
            'shipping' => ['DELIVERY_FAILED', 'DELIVERY_SHIPPED', 'DELIVERY_DELIVERED', 'RETRY_APPROVED'],
            'refund' => ['REFUND_CREATED', 'REFUND_COMPLETED', 'REFUND_FAILED'],
            default => [
                'POOL_MOQ_REACHED', 'PAYMENT_SUCCESS', 'PAYMENT_FAILED', 'PAYMENT_EXPIRED', 'RESERVATION_EXPIRING',
            ],
        };
    }

    private function timeGroup(DateTimeInterface $timestamp): string
    {
        $createdAt = Carbon::parse($timestamp)->setTimezone(config('app.timezone'));
        $today = now()->startOfDay();

        if ($createdAt->greaterThanOrEqualTo($today)) {
            return 'Hari ini';
        }

        if ($createdAt->greaterThanOrEqualTo($today->copy()->subDay())) {
            return 'Kemarin';
        }

        if ($createdAt->greaterThanOrEqualTo($today->copy()->startOfWeek())) {
            return 'Minggu ini';
        }

        return 'Lebih lama';
    }
}
