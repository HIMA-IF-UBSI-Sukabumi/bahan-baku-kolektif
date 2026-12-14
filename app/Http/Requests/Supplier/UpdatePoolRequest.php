<?php

declare(strict_types=1);

namespace App\Http\Requests\Supplier;

use App\Enums\CourierType;
use App\Enums\ParticipantStatus;
use App\Models\Pool;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePoolRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        $supplierId = $this->user()?->supplier?->getKey();
        $pool = Pool::query()
            ->whereHas('product', fn ($query) => $query->where('supplier_id', $supplierId))
            ->find((string) $this->route('pool'));
        $hasParticipants = $pool?->participants()
            ->where('status', '!=', ParticipantStatus::Cancelled)
            ->exists() ?? false;
        $presence = $this->input('intent') === 'draft' || $hasParticipants
            ? 'sometimes'
            : 'required';

        /** @var array<string, array<int, mixed>> $rules */
        $rules = [
            'intent' => ['required', Rule::in(['draft', 'publish'])],
            'title' => ['required', 'string', 'max:180'],
            'description' => ['nullable', 'string'],
            'pool_price' => [$presence, 'nullable', 'numeric', 'min:0'],
            'min_quantity' => [$presence, 'nullable', 'integer', 'min:1'],
            'target_quantity' => [$presence, 'nullable', 'integer', 'min:1'],
            'supplier_shipping_share_percent' => [
                $presence,
                'nullable',
                'integer',
                Rule::in([0, 25, 50, 75, 100]),
            ],
            'courier_ids' => [$presence, 'array', 'max:20'],
            'courier_ids.*' => [
                'uuid',
                'distinct',
                Rule::exists('shipping_couriers', 'id')
                    ->where('is_active', true)
                    ->where(static function ($query) use ($supplierId): void {
                        $query->where(static function ($platformQuery): void {
                            $platformQuery->where('courier_type', CourierType::Platform->value)
                                ->whereNull('supplier_id');
                        })->orWhere(static function ($supplierQuery) use ($supplierId): void {
                            $supplierQuery->where('courier_type', CourierType::Supplier->value)
                                ->where('supplier_id', $supplierId);
                        });
                    }),
            ],
            'start_at' => [$presence, 'nullable', 'date'],
            'deadline' => [$presence, 'nullable', 'date', 'after:start_at'],
        ];

        if ($presence === 'required') {
            $rules['target_quantity'][] = 'gte:min_quantity';
            $rules['courier_ids'][] = 'min:1';
        }

        return $rules;
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $supplierId = $this->user()?->supplier?->getKey();
            $pool = Pool::query()
                ->whereHas('product', fn ($query) => $query->where('supplier_id', $supplierId))
                ->find((string) $this->route('pool'));

            if ($pool !== null) {
                $stockQuantity = $pool->product->stock_quantity;
                $minQuantity = (int) ($this->input('min_quantity') ?? $pool->min_quantity);
                $targetQuantity = (int) ($this->input('target_quantity') ?? $pool->target_quantity);

                if ($minQuantity > 0 && $minQuantity > $stockQuantity) {
                    $validator->errors()->add('min_quantity', 'MOQ melebihi stok produk yang tersedia.');
                }

                if ($targetQuantity > 0 && $targetQuantity > $stockQuantity) {
                    $validator->errors()->add('target_quantity', 'Target kuantitas melebihi stok produk yang tersedia.');
                }

                if ($minQuantity > 0 && $targetQuantity > 0 && $targetQuantity < $minQuantity) {
                    $validator->errors()->add('target_quantity', 'Target kuantitas harus minimal sama dengan MOQ.');
                }
            }

            if ($this->input('intent') !== 'publish') {
                return;
            }

            $startAt = CarbonImmutable::parse((string) $this->input('start_at'));
            $deadline = CarbonImmutable::parse((string) $this->input('deadline'));

            if ($deadline->greaterThan($startAt->addDays(30))) {
                $validator->errors()->add('deadline', 'Deadline maksimal 30 hari setelah waktu mulai pool.');
            }
        });
    }
}
