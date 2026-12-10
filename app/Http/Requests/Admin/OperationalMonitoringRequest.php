<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Enums\DeliveryStatus;
use App\Enums\PaymentStatus;
use App\Enums\PayoutStatus;
use App\Enums\PoolStatus;
use App\Enums\RefundStatus;
use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class OperationalMonitoringRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        return $user instanceof User && $user->role === UserRole::Admin;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:100'],
            'date_from' => ['nullable', 'date_format:Y-m-d'],
            'date_to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:date_from'],
            'pool_status' => ['nullable', Rule::enum(PoolStatus::class)],
            'transaction_status' => ['nullable', Rule::enum(PaymentStatus::class)],
            'delivery_status' => ['nullable', Rule::enum(DeliveryStatus::class)],
            'refund_status' => ['nullable', Rule::enum(RefundStatus::class)],
            'payout_status' => ['nullable', Rule::enum(PayoutStatus::class)],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'date_to.after_or_equal' => 'Tanggal sampai harus sama atau setelah tanggal dari.',
        ];
    }
}
