<?php

namespace App\Services;

use App\Enums\VerificationStatus;
use App\Models\Customer;
use App\Models\Pool;
use App\Models\User;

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
            'product.supplier:id,business_name,verification_status',
        ]);

        $product = $pool->product;

        abort_if($product === null || ! $product->is_active, 404);

        $category = $product->category;
        $supplier = $product->supplier;

        abort_if($category === null || $supplier === null, 404);
        abort_unless($supplier->verification_status === VerificationStatus::Verified, 404);

        $deadlineState = $this->presenter->deadlineState($pool->deadline);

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
            'category' => [
                'id' => $category->id,
                'name' => $category->name,
            ],
            'supplier' => [
                'id' => $supplier->id,
                'businessName' => $supplier->business_name,
                'isVerified' => $supplier->verification_status === VerificationStatus::Verified,
            ],
        ];
    }
}
