<?php

namespace App\Http\Requests\Customer;

use Illuminate\Foundation\Http\FormRequest;

class StoreCustomerAddressRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $normalized = [];

        foreach (['phone', 'postal_code'] as $field) {
            $value = $this->input($field);

            if (is_string($value) && $value !== '') {
                $normalized[$field] = preg_replace('/\D+/', '', $value);
            }
        }

        $this->merge($normalized);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'label' => ['required', 'string', 'max:50'],
            'contact_name' => ['required', 'string', 'max:150'],
            'phone' => ['required', 'string', 'digits_between:10,15'],
            'province' => ['required', 'string', 'max:100'],
            'city' => ['required', 'string', 'max:100'],
            'district' => ['required', 'string', 'max:100'],
            'postal_code' => ['nullable', 'digits:5'],
            'full_address' => ['required', 'string'],
            'note' => ['nullable', 'string', 'max:255'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'is_default' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'label.required' => 'Label alamat wajib diisi.',
            'label.max' => 'Label alamat maksimal 50 karakter.',
            'contact_name.required' => 'Nama penerima wajib diisi.',
            'contact_name.max' => 'Nama penerima maksimal 150 karakter.',
            'phone.required' => 'Nomor telepon wajib diisi.',
            'phone.digits_between' => 'Nomor telepon minimal 10 digit.',
            'province.required' => 'Provinsi wajib diisi.',
            'city.required' => 'Kota/kabupaten wajib diisi.',
            'district.required' => 'Kecamatan wajib diisi.',
            'postal_code.digits' => 'Kode pos harus 5 digit.',
            'full_address.required' => 'Alamat lengkap wajib diisi.',
            'note.max' => 'Catatan maksimal 255 karakter.',
            'latitude.numeric' => 'Titik lokasi tidak valid.',
            'longitude.numeric' => 'Titik lokasi tidak valid.',
        ];
    }
}
