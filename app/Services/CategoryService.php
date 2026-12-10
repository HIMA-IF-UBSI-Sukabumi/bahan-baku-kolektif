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
     * The whole tree, at any depth. Loading every category in one query and
     * grouping it in memory keeps the query count constant no matter how deep
     * the nesting goes, and means a category can never silently drop out of the
     * page just because it sits below the second level.
     *
     * @return array<int, array<string, mixed>>
     */
    public function tree(): array
    {
        /** @var Collection<int, Category> $categories */
        $categories = Category::query()
            ->withCount('products')
            ->orderBy('name')
            ->get();

        $childrenByParent = [];

        foreach ($categories as $category) {
            if ($category->category_parent_id !== null) {
                $childrenByParent[$category->category_parent_id][] = $category;
            }
        }

        $nodes = [];

        foreach ($categories as $category) {
            if ($category->category_parent_id === null) {
                $nodes[] = $this->nodeData($category, $childrenByParent, true, []);
            }
        }

        return $nodes;
    }

    /**
     * @param  array<string, array<int, Category>>  $childrenByParent
     * @param  array<string, bool>  $path  guards against a cyclic parent chain
     * @return array<string, mixed>
     */
    private function nodeData(
        Category $category,
        array $childrenByParent,
        bool $withChildren = false,
        array $path = [],
    ): array {
        $productCount = (int) ($category->products_count ?? 0);
        // Derived from the grouped tree rather than from a `children_count`
        // aggregate: a missing aggregate would read as 0 and wrongly offer a
        // delete button on a parent category.
        $childrenCount = count($childrenByParent[$category->id] ?? []);

        $data = [
            'id' => $category->id,
            'parentId' => $category->category_parent_id,
            'name' => $category->name,
            'slug' => $category->slug,
            'description' => $category->description,
            'imageUrl' => $this->imageUrl($category->image_path),
            'isActive' => (bool) $category->is_active,
            'productCount' => $productCount,
            'canDelete' => $productCount === 0 && $childrenCount === 0,
        ];

        if (! $withChildren) {
            return $data;
        }

        $path[$category->id] = true;
        $children = [];

        foreach ($childrenByParent[$category->id] ?? [] as $child) {
            if (isset($path[$child->id])) {
                continue;
            }

            $children[] = $this->nodeData($child, $childrenByParent, true, $path);
        }

        $data['children'] = $children;

        return $data;
    }

    /**
     * Every category except the excluded one and its descendants, rendered as
     * "Root › Child › Grandchild" so an admin can nest at any depth.
     *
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

        /** @var Collection<int, Category> $categories */
        $categories = Category::query()->orderBy('name')->get();

        $childrenByParent = [];

        foreach ($categories as $category) {
            $parentId = $category->category_parent_id;

            if ($parentId !== null) {
                $childrenByParent[$parentId][] = $category;
            }
        }

        $options = [];
        $visited = [];

        foreach ($categories as $category) {
            if ($category->category_parent_id !== null) {
                continue;
            }

            $this->flattenOption($category, null, $childrenByParent, $excludedIds, $options, $visited);
        }

        return $options;
    }

    /**
     * @param  array<string, array<int, Category>>  $childrenByParent
     * @param  array<int, string>  $excludedIds
     * @param  array<int, array{id: string, name: string}>  $options
     * @param  array<string, bool>  $visited
     */
    private function flattenOption(
        Category $category,
        ?string $prefix,
        array $childrenByParent,
        array $excludedIds,
        array &$options,
        array &$visited,
    ): void {
        if (isset($visited[$category->id])) {
            return;
        }

        $visited[$category->id] = true;

        $label = $prefix === null ? $category->name : $prefix.' › '.$category->name;

        if (! in_array($category->id, $excludedIds, true)) {
            $options[] = ['id' => $category->id, 'name' => $label];
        }

        foreach ($childrenByParent[$category->id] ?? [] as $child) {
            $this->flattenOption($child, $label, $childrenByParent, $excludedIds, $options, $visited);
        }
    }

    /**
     * Walks one level per query instead of one query per node.
     *
     * @return array<int, string>
     */
    public function descendantIds(Category $category): array
    {
        $ids = [];
        $frontier = [$category->id];
        $seen = [$category->id => true];

        while ($frontier !== []) {
            $childIds = Category::query()
                ->whereIn('category_parent_id', $frontier)
                ->pluck('id')
                ->all();

            $frontier = [];

            foreach ($childIds as $childId) {
                if (isset($seen[$childId])) {
                    continue;
                }

                $seen[$childId] = true;
                $ids[] = $childId;
                $frontier[] = $childId;
            }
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
            // A create with no `is_active` key is a new, active category.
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
            'name' => $data['name'],
            'slug' => $data['slug'],
            'description' => $data['description'] ?? null,
        ];

        // An omitted key means "leave it alone"; only an explicit value changes
        // the state. Otherwise a partial update silently reactivates the row.
        if (array_key_exists('is_active', $data)) {
            $attributes['is_active'] = (bool) $data['is_active'];
        }

        // Same rule for the parent: an omitted key keeps the current parent,
        // while an explicit empty value is how the admin moves a category to
        // the top level.
        if (array_key_exists('category_parent_id', $data)) {
            $parentId = $data['category_parent_id'];
            $attributes['category_parent_id'] = $parentId === '' || $parentId === null
                ? null
                : (string) $parentId;
        }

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
}
