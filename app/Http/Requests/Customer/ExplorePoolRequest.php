<?php

namespace App\Http\Requests\Customer;

use Illuminate\Foundation\Http\FormRequest;

class ExplorePoolRequest extends FormRequest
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
            'search' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', 'string', 'in:ending,savings,newest,progress'],
            'categories' => ['nullable', 'array'],
            'categories.*' => ['uuid'],
            'min_price' => ['nullable', 'numeric', 'min:0'],
            'max_price' => ['nullable', 'numeric', 'min:0'],
            'shipping_shares' => ['nullable', 'array'],
            'shipping_shares.*' => ['integer', 'in:0,25,50,75,100'],
            'moq_reached' => ['nullable', 'boolean'],
            'per_page' => ['nullable', 'integer', 'min:9', 'max:45'],
        ];
    }
}
