<?php

declare(strict_types=1);

namespace App\Http\Requests\Supplier;

use App\Models\Product;
use App\Models\User;
use Brick\Math\BigDecimal;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePoolRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        $supplierId = $this->user()?->supplier?->getKey();

        return [
            'product_id' => [
                'required',
                'uuid',
                Rule::exists('products', 'id')
                    ->where('supplier_id', $supplierId ?? '')
                    ->where('is_active', true),
            ],
            'title' => ['required', 'string', 'max:180'],
            'description' => ['nullable', 'string'],
            'pool_price' => ['required', 'numeric', 'min:0'],
            'min_quantity' => ['required', 'integer', 'min:1'],
            'target_quantity' => ['required', 'integer', 'gte:min_quantity'],
            'supplier_shipping_share_percent' => ['required', 'integer', Rule::in([0, 25, 50, 75, 100])],
            'start_at' => ['required', 'date'],
            'deadline' => ['required', 'date', 'after:start_at'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $supplierId = $this->user()?->supplier?->getKey();
            $product = Product::query()
                ->where('supplier_id', $supplierId)
                ->find($this->string('product_id')->toString());

            if ($product === null) {
                return;
            }

            $targetQuantity = $this->integer('target_quantity');

            if ($targetQuantity > $product->stock_quantity) {
                $validator->errors()->add('target_quantity', 'Target kuantitas melebihi stok produk yang tersedia.');
            }

            if (BigDecimal::of((string) $this->input('pool_price'))->isGreaterThan((string) $product->retail_price)) {
                $validator->errors()->add('pool_price', 'Harga pool tidak boleh melebihi harga retail produk.');
            }

            $startAt = CarbonImmutable::parse((string) $this->input('start_at'));
            $deadline = CarbonImmutable::parse((string) $this->input('deadline'));

            if ($deadline->greaterThan($startAt->addDays(30))) {
                $validator->errors()->add('deadline', 'Deadline maksimal 30 hari setelah waktu mulai pool.');
            }
        });
    }
}
