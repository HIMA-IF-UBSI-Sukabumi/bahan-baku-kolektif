<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Notification;
use App\Models\User;
use DateTimeInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Carbon;

final class SupplierNotificationService
{
    private const PAGE_SIZE = 15;

    /**
     * @param  array{category?: string, unread_only?: bool, page?: int}  $filters
     * @return array{
     *     notifications: LengthAwarePaginator<int, array<string, mixed>>,
     *     unreadCount: int,
     *     hasAny: bool
     * }
     */
    public function index(User $user, array $filters): array
    {
        $query = $this->baseQuery($user);
        $category = $filters['category'] ?? 'all';

        if ($category !== 'all') {
            $query->whereIn('notification_type', $this->typesForCategory($category));
        }

        if (($filters['unread_only'] ?? false) === true) {
            $query->where('is_read', false);
        }

        $notifications = $query->paginate(self::PAGE_SIZE)->withQueryString();
        $notifications->setCollection(collect($this->formatNotifications(
            $notifications->getCollection(),
        )));

        return [
            'notifications' => $notifications,
            'unreadCount' => $this->unreadCount($user),
            'hasAny' => $this->baseQuery($user)->exists(),
        ];
    }

    /** @return array<int, array<string, mixed>> */
    public function recentNotifications(User $user, int $limit = 5): array
    {
        return $this->formatNotifications(
            $this->baseQuery($user)
                ->orderByDesc('created_at')
                ->limit($limit)
                ->get(),
        );
    }

    public function unreadCount(User $user): int
    {
        return $this->baseQuery($user)->where('is_read', false)->count();
    }

    public function markRead(User $user, string $notificationId): void
    {
        $notification = $this->baseQuery($user)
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
        $this->baseQuery($user)
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => now(),
            ]);
    }

    /** @return Builder<Notification> */
    private function baseQuery(User $user): Builder
    {
        return Notification::query()
            ->where('user_id', $user->getKey())
            ->orderByDesc('created_at')
            ->orderByDesc('id');
    }

    /**
     * @param  Collection<int, Notification>  $notifications
     * @return array<int, array<string, mixed>>
     */
    private function formatNotifications(Collection $notifications): array
    {
        return $notifications
            ->map(function (Notification $model): array {
                $type = (string) $model->getAttribute('notification_type');
                $timestamp = $model->getAttribute('created_at');
                $createdAt = $timestamp instanceof DateTimeInterface
                    ? Carbon::parse($timestamp)->setTimezone(config('app.timezone'))
                    : null;

                return [
                    'id' => (string) $model->getAttribute('id'),
                    'title' => (string) $model->getAttribute('title'),
                    'message' => (string) $model->getAttribute('message'),
                    'type' => $type,
                    'category' => $this->categoryForType($type),
                    'isRead' => (bool) $model->getAttribute('is_read'),
                    'createdAt' => $createdAt?->toIso8601String(),
                    'timeGroup' => $createdAt === null
                        ? 'Lebih lama'
                        : $this->timeGroup($createdAt),
                    'icon' => match ($type) {
                        'PAYMENT_SUCCESS', 'DELIVERY_DELIVERED', 'VERIFICATION_APPROVED' => 'check-circle',
                        'VERIFICATION_REJECTED' => 'alert-circle',
                        'PAYMENT_FAILED', 'PAYMENT_CANCELLED', 'DELIVERY_FAILED' => 'alert-circle',
                        'PAYMENT_EXPIRED', 'PAYMENT_PENDING', 'RESERVATION_EXPIRING',
                        'POOL_DEADLINE_REACHED', 'POOL_EXTENSION_REQUIRED',
                        'RETRY_DEADLINE_EXPIRED', 'VERIFICATION_REVIEW_NOTICE' => 'clock',
                        'DELIVERY_SHIPPED', 'RETRY_APPROVED' => 'truck',
                        'REFUND_CREATED', 'REFUND_COMPLETED', 'PAYOUT_PAID', 'PAYOUT_FAILED' => 'wallet',
                        default => 'layers',
                    },
                    'tone' => match ($type) {
                        'PAYMENT_SUCCESS', 'DELIVERY_DELIVERED', 'REFUND_COMPLETED',
                        'VERIFICATION_APPROVED' => 'green',
                        'VERIFICATION_REJECTED' => 'red',
                        'PAYMENT_FAILED', 'PAYMENT_CANCELLED', 'DELIVERY_FAILED',
                        'POOL_DEADLINE_REACHED', 'PAYOUT_FAILED', 'RETRY_DEADLINE_EXPIRED' => 'red',
                        'PAYOUT_PAID' => 'green',
                        'DELIVERY_SHIPPED', 'RETRY_APPROVED' => 'blue',
                        default => 'amber',
                    },
                    'url' => $this->targetUrl(
                        $type,
                        $this->stringAttribute($model, 'pool_id'),
                    ),
                    'cta' => $this->ctaFor(
                        $type,
                        $this->stringAttribute($model, 'pool_id'),
                    ),
                ];
            })
            ->values()
            ->all();
    }

    private function categoryForType(string $type): string
    {
        if (in_array($type, [
            'DELIVERY_FAILED', 'DELIVERY_SHIPPED', 'DELIVERY_DELIVERED', 'RETRY_APPROVED',
            'RETRY_DEADLINE_EXPIRED',
        ], true)) {
            return 'shipping';
        }

        if (in_array($type, ['REFUND_CREATED', 'REFUND_COMPLETED'], true)) {
            return 'refund';
        }

        return 'pool';
    }

    /** @return list<string> */
    private function typesForCategory(string $category): array
    {
        return match ($category) {
            'shipping' => [
                'DELIVERY_FAILED', 'DELIVERY_SHIPPED', 'DELIVERY_DELIVERED', 'RETRY_APPROVED',
                'RETRY_DEADLINE_EXPIRED',
            ],
            'refund' => ['REFUND_CREATED', 'REFUND_COMPLETED'],
            default => [
                'POOL_MOQ_REACHED', 'POOL_DEADLINE_REACHED', 'POOL_EXTENSION_REQUIRED',
                'PAYMENT_SUCCESS', 'PAYMENT_PENDING', 'PAYMENT_FAILED',
                'PAYMENT_CANCELLED', 'PAYMENT_EXPIRED', 'RESERVATION_EXPIRING',
                'PAYOUT_PAID', 'PAYOUT_FAILED',
                'VERIFICATION_APPROVED', 'VERIFICATION_REJECTED',
                'VERIFICATION_REVIEW_NOTICE',
            ],
        };
    }

    private function stringAttribute(Notification $notification, string $key): ?string
    {
        $value = $notification->getAttribute($key);

        return is_string($value) && $value !== '' ? $value : null;
    }

    private function targetUrl(string $type, ?string $poolId): string
    {
        if (in_array($type, [
            'DELIVERY_FAILED', 'RETRY_APPROVED', 'RETRY_DEADLINE_EXPIRED',
        ], true)) {
            return route('supplier.retry-decisions.index');
        }

        if (in_array($type, [
            'DELIVERY_SHIPPED', 'DELIVERY_DELIVERED', 'REFUND_CREATED', 'REFUND_COMPLETED',
        ], true)) {
            return route('supplier.deliveries.index');
        }

        if (in_array($type, ['PAYOUT_PAID', 'PAYOUT_FAILED'], true)) {
            return route('supplier.payouts.index');
        }

        if ($type === 'VERIFICATION_APPROVED') {
            return route('supplier.dashboard');
        }

        if ($type === 'VERIFICATION_REJECTED'
            || $type === 'VERIFICATION_REVIEW_NOTICE') {
            return route('supplier.profile.show');
        }

        if ($poolId !== null && in_array($type, [
            'POOL_MOQ_REACHED', 'POOL_DEADLINE_REACHED', 'POOL_EXTENSION_REQUIRED',
            'PAYMENT_SUCCESS', 'PAYMENT_PENDING', 'PAYMENT_FAILED',
            'PAYMENT_CANCELLED', 'PAYMENT_EXPIRED', 'RESERVATION_EXPIRING',
        ], true)) {
            return route('supplier.pools.show', $poolId);
        }

        return route('supplier.pools.index');
    }

    /**
     * @return array{label: string, url: string, tone: string}|null
     */
    private function ctaFor(string $type, ?string $poolId): ?array
    {
        $url = $this->targetUrl($type, $poolId);

        if (in_array($type, [
            'DELIVERY_FAILED', 'RETRY_APPROVED', 'RETRY_DEADLINE_EXPIRED',
        ], true)) {
            return ['label' => 'Lihat Keputusan', 'url' => $url, 'tone' => 'red'];
        }

        if ($type === 'POOL_EXTENSION_REQUIRED') {
            return ['label' => 'Perpanjang Pool', 'url' => $url, 'tone' => 'amber'];
        }

        if (in_array($type, ['PAYOUT_PAID', 'PAYOUT_FAILED'], true)) {
            return [
                'label' => 'Lihat Payout',
                'url' => $url,
                'tone' => $type === 'PAYOUT_FAILED' ? 'red' : 'amber',
            ];
        }

        if ($type === 'VERIFICATION_APPROVED') {
            return ['label' => 'Lihat Dashboard', 'url' => $url, 'tone' => 'amber'];
        }

        if ($type === 'VERIFICATION_REJECTED') {
            return ['label' => 'Perbaiki Profil', 'url' => $url, 'tone' => 'amber'];
        }

        if ($type === 'VERIFICATION_REVIEW_NOTICE') {
            return ['label' => 'Lengkapi Profil', 'url' => $url, 'tone' => 'amber'];
        }

        return null;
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
