<?php

declare(strict_types=1);

namespace App\Http\Requests\Supplier;

use App\Enums\PayoutMethod;
use App\Models\SupplierPayoutAccount;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePayoutAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        return [
            'payment_type' => ['sometimes', Rule::enum(PayoutMethod::class)],
            'provider_name' => ['sometimes', 'required', 'string', 'max:100'],
            'account_identifier' => [
                'sometimes',
                'required',
                'string',
                'max:160',
                function (string $attribute, mixed $value, callable $fail): void {
                    if ($this->paymentType() !== PayoutMethod::Qris->value
                        && ! preg_match('/^\d+$/', (string) $value)) {
                        $fail('Nomor rekening/akun wajib berupa angka.');
                    }
                },
            ],
            'qris_image' => [
                Rule::requiredIf(fn (): bool => $this->needsQrisImage()),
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
        if ($this->paymentType() === PayoutMethod::Qris->value
            && ! $this->has('provider_name')) {
            $this->merge(['provider_name' => 'QRIS']);
        }
    }

    private function paymentType(): ?string
    {
        $input = $this->input('payment_type');

        if ($input !== null) {
            return (string) $input;
        }

        return $this->existingAccount()?->payment_type->value;
    }

    private function needsQrisImage(): bool
    {
        if ($this->paymentType() !== PayoutMethod::Qris->value
            || $this->hasFile('qris_image')) {
            return false;
        }

        $existingPath = $this->existingAccount()?->qris_image_path;

        return $existingPath === null || $existingPath === '';
    }

    private function existingAccount(): ?SupplierPayoutAccount
    {
        $id = $this->route('payoutAccount');

        if (! is_string($id)) {
            return null;
        }

        /** @var SupplierPayoutAccount|null $account */
        $account = SupplierPayoutAccount::query()->find($id);

        return $account;
    }
}
