<?php

declare(strict_types=1);

namespace App\Http\Requests\Supplier;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

class FailDeliveryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        return [
            'description' => ['required', 'string', 'max:2000'],
            'location' => ['nullable', 'string', 'max:180'],
        ];
    }
}
