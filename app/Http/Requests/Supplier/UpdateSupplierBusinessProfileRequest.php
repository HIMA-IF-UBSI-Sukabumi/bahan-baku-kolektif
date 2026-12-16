<?php

declare(strict_types=1);

namespace App\Http\Requests\Supplier;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSupplierBusinessProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'business_name' => ['required', 'string', 'max:180'],
            'contact_name' => ['required', 'string', 'max:150'],
            'business_email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'digits_between:10,15'],
            'address' => ['nullable', 'string', 'max:500'],
        ];
    }
}
