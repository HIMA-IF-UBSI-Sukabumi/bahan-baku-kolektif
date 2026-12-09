<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Category;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class CategoryService
{
    /**
     * @return array<int, array<string, mixed>>
     */
    public function tree(): array
    {
        /** @var Collection<int, Category> $roots */
        $roots = Category::query()
            ->whereNull('category_parent_id')
            ->withCount('products')
            ->with(['children' => function ($query): void {
                $query->withCount('products')->orderBy('name');
            }])
            ->orderBy('name')
            ->get();

        return $roots
            ->map(fn (Category $category): array => $this->nodeData($category, true))
            ->all();
    }

    /**
     * @return array<int, array{id: string, name: string}>
     */
    public function parentOptions(?string $excludeCategoryId = null): array
    {
        $excludedIds = [];

        if ($excludeCategoryId !== null) {
            $excluded = Category::query()->find($excludeCategoryId);

            if ($excluded instanceof Category) {
                $excludedIds = [$excluded->id, ...$this->descendantIds($excluded)];
            }
        }

        $options = [];

        $categories = Category::query()
            ->whereNull('category_parent_id')
            ->with(['children' => fn ($query) => $query->orderBy('name')])
            ->orderBy('name')
            ->get();

        foreach ($categories as $parent) {
            if (! in_array($parent->id, $excludedIds, true)) {
                $options[] = ['id' => $parent->id, 'name' => $parent->name];
            }

            foreach ($parent->children as $child) {
                if (! in_array($child->id, $excludedIds, true)) {
                    $options[] = [
                        'id' => $child->id,
                        'name' => $parent->name.' › '.$child->name,
                    ];
                }
            }
        }

        return $options;
    }

    /**
     * @return array<int, string>
     */
    public function descendantIds(Category $category): array
    {
        $ids = [];

        foreach ($category->children()->get() as $child) {
            $ids[] = $child->id;
            $ids = [...$ids, ...$this->descendantIds($child)];
        }

        return $ids;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, ?UploadedFile $image = null): Category
    {
        if ($image !== null) {
            $data['image_path'] = $image->store('categories', 'public');
        }

        return Category::query()->create([
            'category_parent_id' => $data['category_parent_id'] ?? null,
            'name' => $data['name'],
            'slug' => $data['slug'],
            'description' => $data['description'] ?? null,
            'image_path' => $data['image_path'] ?? null,
            'is_active' => (bool) ($data['is_active'] ?? true),
        ]);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Category $category, array $data, ?UploadedFile $image = null): Category
    {
        $previousImage = $category->image_path;
        $attributes = [
            'category_parent_id' => $data['category_parent_id'] ?? null,
            'name' => $data['name'],
            'slug' => $data['slug'],
            'description' => $data['description'] ?? null,
            'is_active' => (bool) ($data['is_active'] ?? true),
        ];

        if ($image !== null) {
            $attributes['image_path'] = $image->store('categories', 'public');
        }

        $category->update($attributes);

        if ($image !== null && $previousImage !== null && $previousImage !== '') {
            Storage::disk('public')->delete($previousImage);
        }

        return $category;
    }

    public function toggleActive(Category $category): Category
    {
        $category->update(['is_active' => ! $category->is_active]);

        return $category;
    }

    public function delete(Category $category): void
    {
        if ($category->products()->exists() || $category->children()->exists()) {
            throw ValidationException::withMessages([
                'category' => 'Kategori masih dipakai produk atau memiliki subkategori. Nonaktifkan saja.',
            ]);
        }

        $imagePath = $category->image_path;

        $category->delete();

        if ($imagePath !== null && $imagePath !== '') {
            Storage::disk('public')->delete($imagePath);
        }
    }

    public function imageUrl(?string $path): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        if (filter_var($path, FILTER_VALIDATE_URL) !== false) {
            return $path;
        }

        return Storage::disk('public')->url($path);
    }

    /**
     * @return array<string, mixed>
     */
    private function nodeData(Category $category, bool $withChildren = false): array
    {
        $productCount = (int) ($category->products_count ?? 0);

        $data = [
            'id' => $category->id,
            'name' => $category->name,
            'slug' => $category->slug,
            'description' => $category->description,
            'imageUrl' => $this->imageUrl($category->image_path),
            'isActive' => (bool) $category->is_active,
            'productCount' => $productCount,
            'canDelete' => $productCount === 0 && $category->children()->count() === 0,
        ];

        if ($withChildren) {
            $data['children'] = $category->children
                ->map(fn (Category $child): array => $this->nodeData($child))
                ->all();
        }

        return $data;
    }
}
