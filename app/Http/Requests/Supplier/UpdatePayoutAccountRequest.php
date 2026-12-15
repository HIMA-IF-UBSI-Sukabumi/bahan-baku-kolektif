<?php

declare(strict_types=1);

namespace App\Http\Requests\Supplier;

use App\Enums\PayoutMethod;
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
            'payment_type' => [
                'sometimes',
                Rule::in([PayoutMethod::Bank->value, PayoutMethod::EWallet->value]),
            ],
            'provider_name' => ['sometimes', 'required', 'string', 'max:100'],
            'account_identifier' => [
                'sometimes',
                'required',
                'string',
                'max:160',
                'regex:/^\d+$/',
            ],
            'is_default' => ['sometimes', 'boolean'],
        ];
    }
}
