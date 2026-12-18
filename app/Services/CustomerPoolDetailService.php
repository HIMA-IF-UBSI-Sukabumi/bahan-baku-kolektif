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
        $activeParticipant = PoolParticipant::query()
            ->where('pool_id', $pool->id)
            ->where('customer_id', $customer->id)
            ->where('status', '!=', ParticipantStatus::Cancelled)
            ->latest('joined_at')
            ->first();

        $hasJoined = $activeParticipant instanceof PoolParticipant;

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

        $reviewStats = $product->reviews()
            ->selectRaw('COUNT(*) as total, COALESCE(AVG(rate), 0) as average')
            ->first();
        $reviewTotal = (int) ($reviewStats->total ?? 0);
        $reviewAverage = round((float) ($reviewStats->average ?? 0), 1);
        $reviewDistributionRaw = $product->reviews()
            ->selectRaw('rate, COUNT(*) as total')
            ->groupBy('rate')
            ->pluck('total', 'rate');

        $reviewDistribution = [];

        foreach (range(1, 5) as $star) {
            $reviewDistribution[$star] = (int) ($reviewDistributionRaw[$star] ?? 0);
        }

        $reviewItems = $product->reviews()
            ->with(['customer:id,full_name,profile_img', 'images:id,review_id,image_path'])
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn ($review): array => [
                'id' => $review->id,
                'customerName' => $review->customer?->full_name ?? 'Customer',
                'customerAvatarUrl' => $this->fileUrl($review->customer?->profile_img),
                'rate' => (int) $review->rate,
                'description' => $review->description,
                'createdAtLabel' => $review->created_at?->locale('id')->diffForHumans() ?? '',
                'imageUrls' => $review->images
                    ->map(fn ($image): string => Storage::url($image->image_path))
                    ->values()
                    ->all(),
            ])
            ->values()
            ->all();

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
                'paidQuantity' => $summary['paidQuantity'],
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
                'activeParticipantId' => $activeParticipant?->id,
                'activeParticipantStatus' => $activeParticipant?->status?->value,
            ],
            'reviews' => [
                'average' => $reviewAverage,
                'total' => $reviewTotal,
                'distribution' => $reviewDistribution,
                'items' => $reviewItems,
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
