<?php

declare(strict_types=1);

namespace App\Http\Controllers\Supplier;

use App\Http\Requests\Supplier\StoreProductRequest;
use App\Http\Requests\Supplier\UpdateProductRequest;
use App\Models\Category;
use App\Services\SupplierProductService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends SupplierController
{
    public function index(Request $request): Response
    {
        $supplier = $this->supplier($request);
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:180'],
            'category_id' => ['nullable', 'uuid'],
            'status' => ['nullable', 'in:active,inactive'],
        ]);

        $products = $supplier->products()
            ->with(['category:id,name', 'images'])
            ->when($filters['search'] ?? null, fn ($query, string $search) => $query
                ->where('name', 'like', '%'.$search.'%'))
            ->when($filters['category_id'] ?? null, fn ($query, string $categoryId) => $query
                ->where('category_id', $categoryId))
            ->when($filters['status'] ?? null, fn ($query, string $status) => $query
                ->where('is_active', $status === 'active'))
            ->latest()
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('supplier/products/index', [
            'title' => 'Produk Saya',
            'businessName' => $supplier->business_name,
            'products' => $products,
            'categories' => Category::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
            'filters' => [
                'search' => $filters['search'] ?? '',
                'category_id' => $filters['category_id'] ?? '',
                'status' => $filters['status'] ?? '',
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $supplier = $this->supplier($request);

        return Inertia::render('supplier/products/form', [
            'title' => 'Tambah Produk',
            'businessName' => $supplier->business_name,
            'isEdit' => false,
            'product' => null,
            'categories' => $this->activeCategories(),
        ]);
    }

    public function store(StoreProductRequest $request, SupplierProductService $service): RedirectResponse
    {
        $data = $request->validated();
        $images = $data['images'] ?? [];

        $service->create($this->supplier($request), $data, $images);

        return to_route('supplier.products.index')->with('success', 'Produk berhasil ditambahkan.');
    }

    public function edit(Request $request, string $product): Response
    {
        $supplier = $this->supplier($request);
        $ownedProduct = $supplier->products()
            ->with(['category:id,name', 'images'])
            ->findOrFail($product);

        return Inertia::render('supplier/products/form', [
            'title' => 'Ubah Produk',
            'businessName' => $supplier->business_name,
            'isEdit' => true,
            'product' => [
                'id' => $ownedProduct->id,
                'name' => $ownedProduct->name,
                'category_id' => $ownedProduct->category_id,
                'unit' => $ownedProduct->unit,
                'retail_price' => (string) $ownedProduct->retail_price,
                'stock_quantity' => $ownedProduct->stock_quantity,
                'description' => $ownedProduct->description,
                'is_active' => $ownedProduct->is_active,
                'images' => $ownedProduct->images
                    ->map(fn ($image): array => [
                        'id' => $image->id,
                        'image_path' => $image->image_path,
                        'is_primary' => $image->is_primary,
                    ])
                    ->all(),
            ],
            'categories' => $this->activeCategories(),
        ]);
    }

    public function update(
        UpdateProductRequest $request,
        string $product,
        SupplierProductService $service,
    ): RedirectResponse {
        $supplier = $this->supplier($request);
        $ownedProduct = $supplier->products()->findOrFail($product);
        $data = $request->validated();
        $images = $data['images'] ?? [];

        $service->update($ownedProduct, $data, $images);

        return to_route('supplier.products.index')->with('success', 'Produk berhasil diperbarui.');
    }

    public function toggleActive(Request $request, string $product): RedirectResponse
    {
        $ownedProduct = $this->supplier($request)->products()->findOrFail($product);
        $ownedProduct->update(['is_active' => ! $ownedProduct->is_active]);

        return back()->with('success', 'Status produk berhasil diperbarui.');
    }

    public function destroy(Request $request, string $product, SupplierProductService $service): RedirectResponse
    {
        $ownedProduct = $this->supplier($request)->products()->findOrFail($product);
        $service->delete($ownedProduct);

        return to_route('supplier.products.index')->with('success', 'Produk berhasil dihapus.');
    }

    /** @return Collection<int, Category> */
    private function activeCategories(): Collection
    {
        return Category::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name']);
    }
}
