<?php

namespace App\Http\Controllers\Customer;

use App\Enums\ParticipantStatus;
use App\Enums\PoolStatus;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\ExplorePoolRequest;
use App\Models\Category;
use App\Models\Pool;
use App\Models\User;
use App\Services\CustomerAccountService;
use App\Services\CustomerPoolDetailService;
use App\Services\CustomerPoolPresenter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class PoolController extends Controller
{
    private const int DEFAULT_PER_PAGE = 9;

    public function __construct(
        private readonly CustomerPoolPresenter $presenter,
        private readonly CustomerPoolDetailService $poolDetail,
        private readonly CustomerAccountService $account,
    ) {}

    public function index(ExplorePoolRequest $request): Response
    {
        $validated = $request->validated();

        $search = isset($validated['search']) ? trim((string) $validated['search']) : '';
        $sort = (string) ($validated['sort'] ?? 'ending');
        $selectedCategories = array_values(array_filter(
            (array) ($validated['categories'] ?? []),
            static fn (mixed $id): bool => is_string($id) && $id !== '',
        ));
        $minPrice = isset($validated['min_price']) ? (float) $validated['min_price'] : null;
        $maxPrice = isset($validated['max_price']) ? (float) $validated['max_price'] : null;
        $shippingShares = array_values(array_map(
            static fn (mixed $share): int => (int) $share,
            (array) ($validated['shipping_shares'] ?? []),
        ));
        $moqReached = (bool) ($validated['moq_reached'] ?? false);
        $perPage = (int) ($validated['per_page'] ?? self::DEFAULT_PER_PAGE);

        $categoryTree = $this->getActiveCategoryTree();
        $expandedCategoryIds = $this->expandSelectedCategories($selectedCategories, $categoryTree);

        $query = Pool::query()
            ->with([
                'product.images' => fn ($imageQuery) => $imageQuery->orderByDesc('is_primary'),
                'product.category:id,name',
                'product.supplier:id,business_name,verification_status',
            ])
            ->whereIn('status', [PoolStatus::Open, PoolStatus::MoqReached])
            ->whereHas('product', function (Builder $productQuery): void {
                $productQuery
                    ->where('is_active', true)
                    ->whereHas('supplier', function (Builder $supplierQuery): void {
                        $supplierQuery->where('verification_status', VerificationStatus::Verified);
                    });
            });

        if ($search !== '') {
            $query->where(function (Builder $searchQuery) use ($search): void {
                $searchQuery
                    ->where('title', 'like', "%{$search}%")
                    ->orWhereHas('product', function (Builder $productQuery) use ($search): void {
                        $productQuery->where('name', 'like', "%{$search}%");
                    })
                    ->orWhereHas('product.supplier', function (Builder $supplierQuery) use ($search): void {
                        $supplierQuery->where('business_name', 'like', "%{$search}%");
                    });
            });
        }

        if ($expandedCategoryIds !== []) {
            $query->whereHas('product', function (Builder $productQuery) use ($expandedCategoryIds): void {
                $productQuery->whereIn('category_id', $expandedCategoryIds);
            });
        }

        if ($minPrice !== null) {
            $query->where('pool_price', '>=', $minPrice);
        }

        if ($maxPrice !== null) {
            $query->where('pool_price', '<=', $maxPrice);
        }

        if ($shippingShares !== []) {
            $query->whereIn('supplier_shipping_share_percent', $shippingShares);
        }

        if ($moqReached) {
            $query->where(function (Builder $moqQuery): void {
                $moqQuery
                    ->where('status', PoolStatus::MoqReached)
                    ->orWhereRaw(
                        '(SELECT COALESCE(SUM(quantity), 0) FROM pool_participants '
                        .'WHERE pool_participants.pool_id = pools.id '
                        .'AND pool_participants.status = ?) >= pools.min_quantity',
                        [ParticipantStatus::Paid->value],
                    );
            });
        }

        $this->applySorting($query, $sort);

        $total = (clone $query)->count();
        $pools = $query->limit($perPage)->get();

        return Inertia::render('customer/pools/index', [
            'pools' => $pools->map(fn (Pool $pool): array => $this->presenter->summary($pool))->values(),
            'pagination' => [
                'total' => $total,
                'showing' => $pools->count(),
                'perPage' => $perPage,
                'hasMore' => $pools->count() < $total,
            ],
            'categories' => $categoryTree,
            'filters' => [
                'search' => $search,
                'sort' => $sort,
                'categories' => $selectedCategories,
                'min_price' => $minPrice,
                'max_price' => $maxPrice,
                'shipping_shares' => $shippingShares,
                'moq_reached' => $moqReached,
            ],
        ]);
    }

    public function show(Request $request, Pool $pool): Response
    {
        $user = $request->user();

        abort_unless($user instanceof User, 403);

        return Inertia::render('customer/pools/show/index', [
            ...$this->poolDetail->getDetail($pool, $user),
            'notificationCount' => $this->account->notificationCount($user),
        ]);
    }

    /**
     * @return list<array{id: string, name: string, children: list<array{id: string, name: string}>}>
     */
    private function getActiveCategoryTree(): array
    {
        /** @var Collection<int, Category> $parents */
        $parents = Category::query()
            ->whereNull('category_parent_id')
            ->where('is_active', true)
            ->with([
                'children' => fn ($childQuery) => $childQuery
                    ->where('is_active', true)
                    ->orderBy('name'),
            ])
            ->orderBy('name')
            ->get();

        return $parents->map(static fn (Category $parent): array => [
            'id' => $parent->id,
            'name' => $parent->name,
            'children' => $parent->children->map(static fn (Category $child): array => [
                'id' => $child->id,
                'name' => $child->name,
            ])->values()->all(),
        ])->values()->all();
    }

    /**
     * @param  list<string>  $selectedIds
     * @param  list<array{id: string, name: string, children: list<array{id: string, name: string}>}>  $categoryTree
     * @return list<string>
     */
    private function expandSelectedCategories(array $selectedIds, array $categoryTree): array
    {
        if ($selectedIds === []) {
            return [];
        }

        $expanded = $selectedIds;

        foreach ($categoryTree as $parent) {
            if (in_array($parent['id'], $selectedIds, true)) {
                foreach ($parent['children'] as $child) {
                    $expanded[] = $child['id'];
                }
            }
        }

        return array_values(array_unique($expanded));
    }

    /**
     * @param  Builder<Pool>  $query
     */
    private function applySorting(Builder $query, string $sort): void
    {
        match ($sort) {
            'savings' => $query->orderByRaw('(((retail_price_snapshot - pool_price) * 1.0) / NULLIF(retail_price_snapshot, 0)) DESC'),
            'newest' => $query->orderByDesc('created_at'),
            'progress' => $query->orderByRaw(
                '((COALESCE((SELECT SUM(quantity) FROM pool_participants '
                .'WHERE pool_participants.pool_id = pools.id '
                .'AND pool_participants.status = ?), 0) * 1.0) '
                .'/ NULLIF(target_quantity, 0)) DESC',
                [ParticipantStatus::Paid->value],
            ),
            default => $query->orderBy('deadline'),
        };
    }
}
