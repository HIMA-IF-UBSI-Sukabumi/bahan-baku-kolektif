<?php

namespace App\Http\Requests\Customer;

use App\Models\Customer;
use App\Models\Pool;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreCheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'quantity' => ['required', 'integer', 'min:1'],
            'customer_address_id' => [
                'required',
                'string',
                Rule::exists('customer_address', 'id')->where('customer_id', $this->customer()->id),
            ],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->has('quantity')) {
                    return;
                }

                $pool = $this->route('pool');

                if (! $pool instanceof Pool) {
                    return;
                }

                $remainingQuantity = max(0, (int) $pool->target_quantity - (int) $pool->current_quantity);
                $quantity = (int) $this->input('quantity');

                if ($quantity > $remainingQuantity) {
                    $validator->errors()->add(
                        'quantity',
                        "Jumlah melebihi sisa kuota ({$remainingQuantity}).",
                    );
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'quantity.required' => 'Jumlah wajib diisi.',
            'quantity.integer' => 'Jumlah harus berupa angka bulat.',
            'quantity.min' => 'Jumlah minimal 1.',
            'customer_address_id.required' => 'Pilih alamat pengiriman terlebih dahulu.',
            'customer_address_id.exists' => 'Alamat pengiriman tidak valid.',
        ];
    }

    public function customer(): Customer
    {
        $customer = $this->user()?->customer;

        abort_unless($customer instanceof Customer, 403);

        return $customer;
    }
}
