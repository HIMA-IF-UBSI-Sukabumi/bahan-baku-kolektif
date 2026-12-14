<?php

declare(strict_types=1);

namespace App\Http\Requests\Supplier;

use App\Enums\DeliveryStatus;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateDeliveryStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        return [
            'status' => [
                'required',
                Rule::in([
                    DeliveryStatus::ReadyToShip->value,
                    DeliveryStatus::Shipped->value,
                    DeliveryStatus::InTransit->value,
                    DeliveryStatus::Delivered->value,
                ]),
            ],
            'description' => ['nullable', 'string', 'max:2000'],
            'location' => ['nullable', 'string', 'max:180'],
        ];
    }
}
