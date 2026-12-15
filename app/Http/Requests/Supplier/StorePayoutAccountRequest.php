<?php

declare(strict_types=1);

namespace App\Http\Requests\Supplier;

use App\Enums\PayoutMethod;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePayoutAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        return [
            'payment_type' => ['required', Rule::enum(PayoutMethod::class)],
            'provider_name' => ['required', 'string', 'max:100'],
            'account_identifier' => [
                'required',
                'string',
                'max:160',
                function (string $attribute, mixed $value, callable $fail): void {
                    if ($this->input('payment_type') !== PayoutMethod::Qris->value
                        && ! preg_match('/^\d+$/', (string) $value)) {
                        $fail('Nomor rekening/akun wajib berupa angka.');
                    }
                },
            ],
            'qris_image' => [
                Rule::requiredIf(fn (): bool => $this->input('payment_type') === PayoutMethod::Qris->value),
                'nullable',
                'image',
                'mimes:jpg,jpeg,png',
                'mimetypes:image/jpeg,image/png',
                'max:2048',
            ],
            'is_default' => ['sometimes', 'boolean'],
        ];
    }

    /** @return void */
    protected function prepareForValidation(): void
    {
        if ($this->input('payment_type') === PayoutMethod::Qris->value) {
            $this->merge(['provider_name' => 'QRIS']);
        }
    }
}
