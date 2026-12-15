<?php

namespace App\Http\Requests\Customer;

use Illuminate\Foundation\Http\FormRequest;

class StoreProductReviewRequest extends FormRequest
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
            'rate' => ['required', 'integer', 'min:1', 'max:5'],
            'description' => ['nullable', 'string', 'max:1000'],
            'images' => ['nullable', 'array', 'max:5'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'rate.required' => 'Pilih rating terlebih dahulu.',
            'rate.integer' => 'Rating harus berupa angka bulat.',
            'rate.min' => 'Rating minimal 1 bintang.',
            'rate.max' => 'Rating maksimal 5 bintang.',
            'description.string' => 'Ulasan harus berupa teks.',
            'description.max' => 'Ulasan maksimal 1000 karakter.',
            'images.array' => 'Foto tidak valid.',
            'images.max' => 'Maksimal 5 foto.',
            'images.*.image' => 'Berkas harus berupa gambar.',
            'images.*.mimes' => 'Foto harus berformat JPG, PNG, atau WEBP.',
            'images.*.max' => 'Ukuran setiap foto maksimal 5 MB.',
            'images.*.uploaded' => 'Foto gagal diunggah.',
        ];
    }
}
