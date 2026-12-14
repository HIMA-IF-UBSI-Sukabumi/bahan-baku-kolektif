<?php

declare(strict_types=1);

namespace App\Http\Requests\Supplier;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

class ExtendPoolDeadlineRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    /** @return array<string, array<int, string>> */
    public function rules(): array
    {
        return [
            'deadline' => ['required', 'date', 'after:now'],
        ];
    }
}
