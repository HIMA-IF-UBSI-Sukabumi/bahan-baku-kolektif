<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Product;
use App\Models\Supplier;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Throwable;

class SupplierProductService
{
    /** @param array<string, mixed> $data
     * @param  list<UploadedFile>  $images
     */
    public function create(Supplier $supplier, array $data, array $images): Product
    {
        $storedPaths = [];

        try {
            return DB::transaction(function () use ($supplier, $data, $images, &$storedPaths): Product {
                $product = $supplier->products()->create([
                    ...Arr::except($data, ['images']),
                    'is_active' => $data['is_active'] ?? true,
                ]);

                $this->storeImages($product, $images, $storedPaths, true);

                return $product->load(['category', 'images']);
            });
        } catch (Throwable $exception) {
            Storage::disk('public')->delete($storedPaths);

            throw $exception;
        }
    }

    /** @param array<string, mixed> $data
     * @param  list<UploadedFile>  $images
     */
    public function update(Product $product, array $data, array $images): Product
    {
        $storedPaths = [];

        try {
            return DB::transaction(function () use ($product, $data, $images, &$storedPaths): Product {
                $product->update(Arr::except($data, ['images']));

                if ($images !== []) {
                    $product->images()->update(['is_primary' => false]);
                    $this->storeImages($product, $images, $storedPaths, true);
                }

                return $product->refresh()->load(['category', 'images']);
            });
        } catch (Throwable $exception) {
            Storage::disk('public')->delete($storedPaths);

            throw $exception;
        }
    }

    public function delete(Product $product): void
    {
        abort_if(
            $product->pools()->exists() || $product->reviews()->exists(),
            409,
            'Produk yang sudah memiliki riwayat transaksi atau ulasan tidak dapat dihapus.',
        );

        $images = $product->images()->get();
        $paths = $images->pluck('image_path')->all();

        DB::transaction(fn () => $product->delete());
        Storage::disk('public')->delete($paths);
    }

    /**
     * @param  list<UploadedFile>  $images
     * @param  list<string>  $storedPaths
     */
    private function storeImages(Product $product, array $images, array &$storedPaths, bool $firstIsPrimary): void
    {
        foreach ($images as $index => $image) {
            $path = $image->store('supplier/products', 'public');

            if (! is_string($path)) {
                throw new RuntimeException('Gambar produk gagal disimpan.');
            }

            $storedPaths[] = $path;

            $product->images()->create([
                'image_path' => $path,
                'is_primary' => $firstIsPrimary && $index === 0,
            ]);
        }
    }
}
