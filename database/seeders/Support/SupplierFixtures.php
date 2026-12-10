<?php

declare(strict_types=1);

namespace Database\Seeders\Support;

/**
 * Sumber data tunggal untuk seeder awal: dua supplier, masing-masing tiga produk.
 */
final class SupplierFixtures
{
    public const PASSWORD = 'user1234';

    public const PLACEHOLDER_IMAGE = 'public/apple-touch-icon.png';

    /**
     * @var array<int, array{name: string, slug: string, description: string}>
     */
    public const CATEGORIES = [
        [
            'name' => 'Bahan Pokok',
            'slug' => 'bahan-pokok',
            'description' => 'Bahan pokok dapur seperti tepung, gula, dan beras.',
        ],
        [
            'name' => 'Minyak & Lemak',
            'slug' => 'minyak-lemak',
            'description' => 'Minyak goreng dan bahan lemak untuk memasak.',
        ],
        [
            'name' => 'Sayur & Rempah',
            'slug' => 'sayur-rempah',
            'description' => 'Sayur segar dan rempah dapur.',
        ],
    ];

    /**
     * @var array<int, array{
     *     user: array{name: string, username: string, email: string},
     *     supplier: array{business_name: string, contact_name: string, phone: string, address: string},
     *     products: array<int, array{name: string, description: string, retail_price: int, stock_quantity: int, unit: string, category_slug: string}>
     * }>
     */
    public const SUPPLIERS = [
        [
            'user' => [
                'name' => 'CV Sumber Pangan Jaya',
                'username' => 'sumber-pangan-jaya',
                'email' => 'supplier@sumberpanganjaya.test',
            ],
            'supplier' => [
                'business_name' => 'CV Sumber Pangan Jaya',
                'contact_name' => 'Sari Pangan',
                'phone' => '081234567891',
                'address' => 'Jl. Pasar Baru No. 12, Bandung',
            ],
            'products' => [
                [
                    'name' => 'Tepung Terigu Protein Tinggi 25kg',
                    'description' => 'Tepung terigu protein tinggi untuk roti dan bakery.',
                    'retail_price' => 294000,
                    'stock_quantity' => 120,
                    'unit' => 'karung',
                    'category_slug' => 'bahan-pokok',
                ],
                [
                    'name' => 'Gula Pasir Kristal 50kg',
                    'description' => 'Gula pasir kristal putih kemasan karung 50 kg.',
                    'retail_price' => 850000,
                    'stock_quantity' => 80,
                    'unit' => 'karung',
                    'category_slug' => 'bahan-pokok',
                ],
                [
                    'name' => 'Beras Premium 50kg',
                    'description' => 'Beras premium pulen untuk kebutuhan restoran dan katering.',
                    'retail_price' => 680000,
                    'stock_quantity' => 100,
                    'unit' => 'karung',
                    'category_slug' => 'bahan-pokok',
                ],
            ],
        ],
        [
            'user' => [
                'name' => 'PT Sawit Makmur Sentosa',
                'username' => 'sawit-makmur-sentosa',
                'email' => 'supplier@sawitmakmursentosa.test',
            ],
            'supplier' => [
                'business_name' => 'PT Sawit Makmur Sentosa',
                'contact_name' => 'Budi Sawit',
                'phone' => '081234567892',
                'address' => 'Jl. Raya Perkebunan No. 8, Bekasi',
            ],
            'products' => [
                [
                    'name' => 'Minyak Goreng Sawit 18L',
                    'description' => 'Minyak goreng sawit kemasan jerigen 18 liter.',
                    'retail_price' => 327000,
                    'stock_quantity' => 90,
                    'unit' => 'jerigen',
                    'category_slug' => 'minyak-lemak',
                ],
                [
                    'name' => 'Bawang Merah Brebes Grade A',
                    'description' => 'Bawang merah Brebes grade A, dijual per kilogram.',
                    'retail_price' => 35000,
                    'stock_quantity' => 200,
                    'unit' => 'kg',
                    'category_slug' => 'sayur-rempah',
                ],
                [
                    'name' => 'Cabai Merah Keriting 5kg',
                    'description' => 'Cabai merah keriting segar kemasan 5 kilogram.',
                    'retail_price' => 95000,
                    'stock_quantity' => 60,
                    'unit' => 'kg',
                    'category_slug' => 'sayur-rempah',
                ],
            ],
        ],
    ];
}
