<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreRegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $rules = [
            'role' => ['required', Rule::in(['customer', 'supplier'])],
            'username' => ['required', 'string', 'max:80', 'alpha_dash', Rule::unique('users', 'username')],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'terms' => ['accepted'],
        ];

        if ($this->input('role') === 'supplier') {
            $rules += [
                'business_name' => ['required', 'string', 'max:180'],
                'contact_name' => ['required', 'string', 'max:150'],
                'business_email' => ['nullable', 'string', 'email', 'max:255'],
                'business_phone' => ['nullable', 'string', 'max:30'],
            ];
        } else {
            $rules += [
                'full_name' => ['required', 'string', 'max:150'],
                'phone' => ['nullable', 'string', 'max:30'],
            ];
        }

        return $rules;
    }
}
