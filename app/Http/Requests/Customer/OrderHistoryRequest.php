<?php

namespace App\Http\Requests\Customer;

use Illuminate\Foundation\Http\FormRequest;

class OrderHistoryRequest extends FormRequest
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
            'status' => ['nullable', 'string', 'in:all,pending_payment,paid,shipping,completed,refund'],
            'search' => ['nullable', 'string', 'max:100'],
            'date' => ['nullable', 'string', 'in:all,7d,30d,90d'],
        ];
    }
}
