<?php

namespace App\Services;

use App\Enums\ParticipantStatus;
use App\Enums\PoolStatus;
use App\Enums\VerificationStatus;
use App\Models\Customer;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\User;
use Illuminate\Support\Facades\Storage;

class CustomerPoolDetailService
{
    public function __construct(private readonly CustomerPoolPresenter $presenter) {}

    /**
     * @return array<string, mixed>
     */
    public function getDetail(Pool $pool, User $user): array
    {
        $customer = $user->customer;

        abort_unless($customer instanceof Customer, 403);

        $pool->load([
            'product.category:id,name',
            'product.images' => fn ($query) => $query->orderByDesc('is_primary')->orderBy('created_at'),
            'product.supplier:id,business_name,verification_status,profile_img',
        ]);

        $product = $pool->product;

        abort_if($product === null || ! $product->is_active, 404);

        $category = $product->category;
        $supplier = $product->supplier;

        abort_if($category === null || $supplier === null, 404);
        abort_unless($supplier->verification_status === VerificationStatus::Verified, 404);

        $summary = $this->presenter->summary($pool);
        $deadlineState = $this->presenter->deadlineState($pool->deadline);

        $maxOrderableQuantity = max(0, $summary['targetQuantity'] - $summary['currentQuantity']);
        $hasJoined = PoolParticipant::query()
            ->where('pool_id', $pool->id)
            ->where('customer_id', $customer->id)
            ->where('status', '!=', ParticipantStatus::Cancelled)
            ->exists();

        $disabledReason = match (true) {
            $pool->status === PoolStatus::Canceled => 'CANCELED',
            $pool->status === PoolStatus::Completed => 'FINISHED',
            in_array($pool->status, [PoolStatus::Locked, PoolStatus::Processing], true) => 'CLOSED',
            $pool->status === PoolStatus::Expired || $deadlineState['isExpired'] => 'EXPIRED',
            $hasJoined => 'JOINED',
            $maxOrderableQuantity <= 0 => 'FULL',
            default => null,
        };

        $completedPoolCount = Pool::query()
            ->whereHas('product', fn ($query) => $query->where('supplier_id', $supplier->id))
            ->where('status', PoolStatus::Completed)
            ->count();

        return [
            'pool' => [
                'id' => $pool->id,
                'title' => $pool->title,
                'description' => $pool->description ?? $product->description,
                'unit' => $product->unit,
                'status' => $pool->status->value,
                'statusLabel' => $this->presenter->statusLabel($pool->status),
                'deadline' => $pool->deadline->toIso8601String(),
                'remainingLabel' => $deadlineState['remainingLabel'],
                'isExpired' => $deadlineState['isExpired'],
            ],
            'price' => [
                'poolPrice' => $summary['poolPrice'],
                'retailPrice' => $summary['retailPrice'],
                'savingsPercent' => $summary['savingsPercent'],
                'shippingSharePercent' => $summary['shippingSharePercent'],
            ],
            'progress' => [
                'currentQuantity' => $summary['currentQuantity'],
                'minQuantity' => $summary['minQuantity'],
                'targetQuantity' => $summary['targetQuantity'],
                'progressPercent' => $summary['progressPercent'],
                'moqMarkerPercent' => $summary['moqMarkerPercent'],
                'isMoqReached' => $summary['isMoqReached'],
            ],
            'images' => $product->images
                ->map(fn ($image): array => [
                    'id' => $image->id,
                    'url' => Storage::url($image->image_path),
                    'alt' => $pool->title,
                ])
                ->values()
                ->all(),
            'category' => [
                'id' => $category->id,
                'name' => $category->name,
            ],
            'supplier' => [
                'id' => $supplier->id,
                'businessName' => $supplier->business_name,
                'avatarUrl' => $this->fileUrl($supplier->profile_img),
                'isVerified' => $supplier->verification_status === VerificationStatus::Verified,
                'completedPoolCount' => $completedPoolCount,
            ],
            'purchase' => [
                'maxOrderableQuantity' => $maxOrderableQuantity,
                'isJoinable' => $disabledReason === null,
                'disabledReason' => $disabledReason,
                'hasJoined' => $hasJoined,
            ],
        ];
    }

    private function fileUrl(?string $path): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        if (filter_var($path, FILTER_VALIDATE_URL) !== false) {
            return $path;
        }

        return Storage::disk('public')->url($path);
    }
}
