<?php

namespace App\Services;

use App\Enums\ParticipantStatus;
use App\Enums\PoolStatus;
use App\Models\Pool;
use App\Models\PoolParticipant;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\Storage;

class CustomerPoolPresenter
{
    /**
     * @return array{
     *     id: string,
     *     title: string,
     *     productName: string,
     *     unit: string,
     *     imageUrl: string|null,
     *     supplierName: string,
     *     categoryName: string,
     *     poolPrice: float,
     *     retailPrice: float,
     *     savingsPercent: int,
     *     currentQuantity: int,
     *     paidQuantity: int,
     *     minQuantity: int,
     *     targetQuantity: int,
     *     progressPercent: int,
     *     moqMarkerPercent: int,
     *     isMoqReached: bool,
     *     shippingSharePercent: int,
     *     remainingLabel: string,
     *     isUrgent: bool
     * }
     */
    public function summary(Pool $pool): array
    {
        $product = $pool->product;
        $primaryImage = $product?->images->first();
        $retailPrice = (float) $pool->retail_price_snapshot;
        $poolPrice = (float) $pool->pool_price;
        $savingsPercent = $retailPrice > 0
            ? (int) round((($retailPrice - $poolPrice) / $retailPrice) * 100)
            : 0;
        $targetQuantity = max(0, (int) $pool->target_quantity);
        $currentQuantity = (int) $pool->current_quantity;
        $paidQuantity = (int) PoolParticipant::query()
            ->where('pool_id', $pool->id)
            ->where('status', ParticipantStatus::Paid)
            ->sum('quantity');
        $minQuantity = (int) $pool->min_quantity;
        $progressPercent = $targetQuantity > 0
            ? (int) min(100, round(($paidQuantity / $targetQuantity) * 100))
            : 0;
        $moqMarkerPercent = $targetQuantity > 0
            ? (int) min(100, round(($minQuantity / $targetQuantity) * 100))
            : 0;
        $isMoqReached = $paidQuantity >= $minQuantity || $pool->status === PoolStatus::MoqReached;

        $deadlineState = $this->deadlineState($pool->deadline);

        return [
            'id' => $pool->id,
            'title' => $pool->title,
            'productName' => $product?->name ?? $pool->title,
            'unit' => $product?->unit ?? 'unit',
            'imageUrl' => $primaryImage?->image_path
                ? Storage::url($primaryImage->image_path)
                : null,
            'supplierName' => $product?->supplier?->business_name ?? 'Supplier Terverifikasi',
            'categoryName' => $product?->category?->name ?? 'Bahan Baku',
            'poolPrice' => $poolPrice,
            'retailPrice' => $retailPrice,
            'savingsPercent' => max(0, $savingsPercent),
            'currentQuantity' => $currentQuantity,
            'paidQuantity' => $paidQuantity,
            'minQuantity' => $minQuantity,
            'targetQuantity' => $targetQuantity,
            'progressPercent' => $progressPercent,
            'moqMarkerPercent' => $moqMarkerPercent,
            'isMoqReached' => $isMoqReached,
            'shippingSharePercent' => (int) $pool->supplier_shipping_share_percent,
            'remainingLabel' => $deadlineState['remainingLabel'],
            'isUrgent' => $deadlineState['isUrgent'],
        ];
    }

    /**
     * @return array{remainingLabel: string, isUrgent: bool, isExpired: bool}
     */
    public function deadlineState(?CarbonInterface $deadline): array
    {
        $isUrgent = false;
        $remainingLabel = 'Segera berakhir';

        if ($deadline instanceof CarbonInterface) {
            $now = now();
            $diffMinutes = (int) $now->diffInMinutes($deadline, false);

            if ($diffMinutes <= 0) {
                $remainingLabel = 'Berakhir sebentar lagi';
                $isUrgent = true;
            } elseif ($diffMinutes < 60) {
                $remainingLabel = "Berakhir dalam {$diffMinutes} menit";
                $isUrgent = true;
            } elseif ($diffMinutes < 24 * 60) {
                $hours = (int) floor($diffMinutes / 60);
                $minutes = $diffMinutes % 60;
                $remainingLabel = $minutes > 0
                    ? "Berakhir dalam {$hours}j {$minutes}m"
                    : "Berakhir dalam {$hours} jam";
                $isUrgent = $hours < 6;
            } else {
                $days = (int) ceil($diffMinutes / (24 * 60));
                $remainingLabel = "Berakhir dalam {$days} hari";
            }
        }

        return [
            'remainingLabel' => $remainingLabel,
            'isUrgent' => $isUrgent,
            'isExpired' => $deadline?->isPast() ?? false,
        ];
    }

    public function statusLabel(PoolStatus $status): string
    {
        return match ($status) {
            PoolStatus::Open => 'Aktif',
            PoolStatus::MoqReached => 'MOQ Tercapai',
            PoolStatus::Locked => 'Ditutup',
            PoolStatus::Processing => 'Diproses',
            PoolStatus::Completed => 'Selesai',
            PoolStatus::Expired => 'Berakhir',
            PoolStatus::Canceled => 'Dibatalkan',
        };
    }
}
