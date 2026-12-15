<?php

namespace App\Services;

use App\Enums\ParticipantStatus;
use App\Models\Customer;
use App\Models\Notification;
use App\Models\PoolParticipant;

final class CustomerNotificationService
{
    /**
     * @return list<array{id: string, title: string, message: string, createdAt: string|null, isRead: bool, actionUrl: string|null, actionLabel: string|null}>
     */
    public function getNotifications(Customer $customer): array
    {
        $notifications = Notification::query()
            ->where('user_id', $customer->user_id)
            ->with('pool.product')
            ->latest('created_at')
            ->limit(50)
            ->get();

        $participants = PoolParticipant::query()
            ->where('customer_id', $customer->id)
            ->whereIn('pool_id', $notifications->pluck('pool_id')->filter()->unique())
            ->with('pool')
            ->get()
            ->keyBy('pool_id');

        $productIds = $participants->map(fn (PoolParticipant $participant): ?string => $participant->pool?->product_id)
            ->filter()
            ->unique();

        $reviewedProductIds = $customer->reviews()
            ->whereIn('product_id', $productIds)
            ->pluck('product_id')
            ->all();

        return $notifications->map(function (Notification $notification) use ($participants, $reviewedProductIds): array {
            $participant = $notification->pool_id === null
                ? null
                : $participants->get($notification->pool_id);
            $productId = $participant?->pool?->product_id;
            $canWriteReview = $notification->notification_type === 'ORDER_RECEIVED'
                && $participant instanceof PoolParticipant
                && $participant->status === ParticipantStatus::Completed
                && $productId !== null
                && ! in_array($productId, $reviewedProductIds, true);

            return [
                'id' => $notification->id,
                'title' => $notification->title,
                'message' => $notification->message,
                'createdAt' => $notification->created_at?->toIso8601String(),
                'isRead' => $notification->is_read,
                'actionUrl' => $canWriteReview ? route('customer.orders.review', $participant) : null,
                'actionLabel' => $canWriteReview ? 'Tulis Ulasan' : null,
            ];
        })->values()->all();
    }
}
