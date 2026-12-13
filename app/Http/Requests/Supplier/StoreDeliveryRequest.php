<?php

declare(strict_types=1);

namespace App\Http\Requests\Supplier;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

class StoreDeliveryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        return [
            'participant_id' => ['required', 'uuid'],
            'courier_id' => ['sometimes', 'nullable', 'uuid'],
            'tracking_number' => ['nullable', 'string', 'max:100'],
            'estimated_arrival' => ['nullable', 'date', 'after_or_equal:today'],
            'shipping_cost' => ['required', 'numeric', 'min:0', 'decimal:0,2'],
        ];
    }
}
