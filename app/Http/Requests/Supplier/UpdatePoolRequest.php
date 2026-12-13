<?php

declare(strict_types=1);

namespace App\Http\Requests\Supplier;

use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePoolRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        $presence = $this->input('intent') === 'draft' ? 'sometimes' : 'required';

        /** @var array<string, array<int, mixed>> $rules */
        $rules = [
            'intent' => ['required', Rule::in(['draft', 'publish'])],
            'title' => ['required', 'string', 'max:180'],
            'description' => ['nullable', 'string'],
            'pool_price' => [$presence, 'numeric', 'min:0'],
            'min_quantity' => [$presence, 'integer', 'min:1'],
            'target_quantity' => [$presence, 'integer', 'min:1'],
            'supplier_shipping_share_percent' => [
                $presence,
                'integer',
                Rule::in([0, 25, 50, 75, 100]),
            ],
            'start_at' => [$presence, 'date'],
            'deadline' => [$presence, 'date', 'after:start_at'],
        ];

        if ($presence === 'required') {
            $rules['target_quantity'][] = 'gte:min_quantity';
        }

        return $rules;
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if ($this->input('intent') !== 'publish' || $validator->errors()->isNotEmpty()) {
                return;
            }

            $startAt = CarbonImmutable::parse((string) $this->input('start_at'));
            $deadline = CarbonImmutable::parse((string) $this->input('deadline'));

            if ($deadline->greaterThan($startAt->addDays(30))) {
                $validator->errors()->add('deadline', 'Deadline maksimal 30 hari setelah waktu mulai pool.');
            }
        });
    }
}
