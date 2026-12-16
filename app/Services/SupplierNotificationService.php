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
                        'PAYMENT_SUCCESS', 'DELIVERY_DELIVERED' => 'check-circle',
                        'PAYMENT_FAILED', 'DELIVERY_FAILED' => 'alert-circle',
                        'PAYMENT_EXPIRED', 'RESERVATION_EXPIRING' => 'clock',
                        'DELIVERY_SHIPPED', 'RETRY_APPROVED' => 'truck',
                        'REFUND_CREATED', 'REFUND_COMPLETED' => 'wallet',
                        default => 'layers',
                    },
                    'tone' => match ($type) {
                        'PAYMENT_SUCCESS', 'DELIVERY_DELIVERED', 'REFUND_COMPLETED' => 'green',
                        'PAYMENT_FAILED', 'DELIVERY_FAILED' => 'red',
                        'DELIVERY_SHIPPED', 'RETRY_APPROVED' => 'blue',
                        default => 'amber',
                    },
                    // Supplier belum punya URL detail khusus; CTA dinonaktifkan.
                    'url' => null,
                    'cta' => null,
                ];
            })
            ->values()
            ->all();
    }

    private function categoryForType(string $type): string
    {
        if (in_array($type, [
            'DELIVERY_FAILED', 'DELIVERY_SHIPPED', 'DELIVERY_DELIVERED', 'RETRY_APPROVED',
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
            'shipping' => ['DELIVERY_FAILED', 'DELIVERY_SHIPPED', 'DELIVERY_DELIVERED', 'RETRY_APPROVED'],
            'refund' => ['REFUND_CREATED', 'REFUND_COMPLETED'],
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
