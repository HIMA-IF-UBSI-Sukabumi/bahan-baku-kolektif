<?php

declare(strict_types=1);

namespace App\Http\Requests\Supplier;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

class StorePayoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        return [
            'pool_id' => ['required', 'uuid'],
            'payout_account_id' => ['required', 'uuid'],
            'idempotency_key' => ['sometimes', 'required', 'uuid'],
        ];
    }
}
