<?php

use App\Enums\CourierType;
use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Category;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Delivery;
use App\Models\Notification;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductReview;
use App\Models\ReviewImage;
use App\Models\ShippingCourier;
use App\Models\Supplier;
use App\Models\User;
use App\Services\DeliveryAndRefundService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->withoutVite();
});

/**
 * @return array{0: User, 1: Customer, 2: CustomerAddress}
 */
function createReviewCustomer(string $name = 'Sari Wulandari'): array
{
    $user = User::factory()->create([
        'name' => $name,
        'role' => UserRole::Customer,
    ]);

    $customer = Customer::query()->create([
        'user_id' => $user->id,
        'full_name' => $name,
    ]);

    $address = CustomerAddress::query()->create([
        'customer_id' => $customer->id,
        'label' => 'Rumah',
        'contact_name' => $name,
        'phone' => '081234567890',
        'province' => 'Jawa Barat',
        'city' => 'Bandung',
        'district' => 'Coblong',
        'postal_code' => '40132',
        'full_address' => 'Jl. Ganesha No. 10',
        'is_default' => true,
    ]);

    return [$user, $customer, $address];
}

function createReviewPool(): Pool
{
    $supplierUser = User::factory()->create(['role' => UserRole::Supplier]);
    $supplier = Supplier::query()->create([
        'user_id' => $supplierUser->id,
        'business_name' => 'CV Sumber Pangan Jaya',
        'contact_name' => 'Budi Santoso',
        'business_email' => 'supplier@example.test',
        'verification_status' => VerificationStatus::Verified,
    ]);

    $category = Category::query()->create([
        'name' => 'Sembako',
        'slug' => Str::uuid()->toString(),
        'is_active' => true,
    ]);

    $product = Product::query()->create([
        'supplier_id' => $supplier->id,
        'category_id' => $category->id,
        'name' => 'Tepung Terigu Protein Tinggi',
        'retail_price' => 300000,
        'stock_quantity' => 500,
        'unit' => 'karung',
        'is_active' => true,
    ]);

    return Pool::query()->create([
        'product_id' => $product->id,
        'title' => 'Pool Tepung Terigu Protein Tinggi 25 kg',
        'retail_price_snapshot' => 300000,
        'pool_price' => 240000,
        'min_quantity' => 50,
        'target_quantity' => 100,
        'current_quantity' => 64,
        'supplier_shipping_share_percent' => 50,
        'start_at' => now()->subDays(3),
        'deadline' => now()->addDays(3),
    ]);
}

/**
 * @param  array<string, mixed>  $overrides
 */
function createReviewParticipant(
    Customer $customer,
    CustomerAddress $address,
    Pool $pool,
    array $overrides = [],
): PoolParticipant {
    return PoolParticipant::query()->create(array_merge([
        'pool_id' => $pool->id,
        'customer_id' => $customer->id,
        'customer_address_id' => $address->id,
        'quantity' => 2,
        'unit_price_snapshot' => 100000,
        'subtotal' => 200000,
        'shipping_cost_snapshot' => 10000,
        'supplier_shipping_amount' => 5000,
        'customer_shipping_amount' => 5000,
        'total_amount' => 205000,
        'status' => ParticipantStatus::Completed,
        'reservation_expires_at' => null,
        'joined_at' => now()->subDay(),
    ], $overrides));
}

/**
 * @param  array<string, mixed>  $overrides
 */
function createReviewDelivery(PoolParticipant $participant, array $overrides = []): Delivery
{
    $courier = ShippingCourier::query()->create([
        'courier_name' => 'JNE Trucking',
        'courier_code' => 'JTR',
        'courier_type' => CourierType::Platform,
        'is_active' => true,
    ]);

    return Delivery::query()->create(array_merge([
        'pool_participant_id' => $participant->id,
        'courier_id' => $courier->id,
        'tracking_number' => 'JTR-8849201452',
        'attempt_number' => 1,
        'shipping_cost' => 10000,
        'delivery_status' => DeliveryStatus::Delivered,
        'shipped_at' => now()->subDay(),
        'delivered_at' => now()->subHours(2),
    ], $overrides));
}

test('guest is redirected to login from the review page', function () {
    [, $customer, $address] = createReviewCustomer();
    $participant = createReviewParticipant($customer, $address, createReviewPool());

    $this->get(route('customer.orders.review', $participant))
        ->assertRedirect(route('login'));
});

test('admin and supplier users cannot open the review page', function (UserRole $role) {
    [, $customer, $address] = createReviewCustomer();
    $participant = createReviewParticipant($customer, $address, createReviewPool());

    $this->actingAs(User::factory()->create(['role' => $role]))
        ->get(route('customer.orders.review', $participant))
        ->assertForbidden();
})->with([UserRole::Admin, UserRole::Supplier]);

test('a customer cannot open another customer\'s review page', function () {
    [, $owner, $ownerAddress] = createReviewCustomer('Pemilik Pesanan');
    $participant = createReviewParticipant($owner, $ownerAddress, createReviewPool());

    [$intruder] = createReviewCustomer('Customer Lain');

    $this->actingAs($intruder)
        ->get(route('customer.orders.review', $participant))
        ->assertNotFound();
});

test('a participant that is not completed renders the locked state', function () {
    [$user, $customer, $address] = createReviewCustomer();
    $participant = createReviewParticipant($customer, $address, createReviewPool(), [
        'status' => ParticipantStatus::Fulfilling,
    ]);

    $this->actingAs($user)
        ->get(route('customer.orders.review', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/review/index')
            ->where('isEligible', false)
            ->where('existingReview', null)
            ->where('maxImages', 5)
            ->where('maxDescriptionLength', 1000)
            ->where('orderDetailUrl', route('customer.orders.show', $participant))
        );
});

test('a completed participant gets review page data from the latest delivered delivery', function () {
    [$user, $customer, $address] = createReviewCustomer();
    $pool = createReviewPool();
    $product = $pool->product;

    ProductImage::query()->create([
        'product_id' => $product->id,
        'image_path' => 'products/tepung.jpg',
        'is_primary' => true,
    ]);

    $participant = createReviewParticipant($customer, $address, $pool);
    $deliveredAt = now()->subHours(2)->startOfSecond();
    createReviewDelivery($participant, ['delivered_at' => $deliveredAt]);

    $this->actingAs($user)
        ->get(route('customer.orders.review', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/review/index')
            ->where('product.title', 'Pool Tepung Terigu Protein Tinggi 25 kg')
            ->where('product.supplierName', 'CV Sumber Pangan Jaya')
            ->where('product.imageUrl', Storage::url('products/tepung.jpg'))
            ->where('product.quantity', 2)
            ->where('product.unit', 'karung')
            ->where('product.quantityLabel', '2 karung')
            ->where('receivedAt', $deliveredAt->toIso8601String())
            ->where('isEligible', true)
            ->where('existingReview', null)
            ->where('maxImages', 5)
            ->where('maxDescriptionLength', 1000)
            ->where('orderDetailUrl', route('customer.orders.show', $participant))
            ->where('notificationCount', 0)
        );
});

test('receivedAt falls back to participant updated_at when no delivered delivery exists', function () {
    [$user, $customer, $address] = createReviewCustomer();
    $participant = createReviewParticipant($customer, $address, createReviewPool());
    $updatedAt = now()->subDay()->startOfSecond();
    $participant->forceFill(['updated_at' => $updatedAt])->save();

    $this->actingAs($user)
        ->get(route('customer.orders.review', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('receivedAt', $updatedAt->toIso8601String())
        );
});

test('an existing review renders read-only data with storage urls', function () {
    [$user, $customer, $address] = createReviewCustomer();
    $pool = createReviewPool();

    ProductReview::query()->create([
        'product_id' => $pool->product_id,
        'customer_id' => $customer->id,
        'rate' => 4,
        'description' => 'Tepung kering dan bersih.',
    ]);

    $review = ProductReview::query()->firstOrFail();

    ReviewImage::query()->create([
        'review_id' => $review->id,
        'image_path' => 'customers/reviews/foto.jpg',
    ]);

    $participant = createReviewParticipant($customer, $address, $pool);

    $this->actingAs($user)
        ->get(route('customer.orders.review', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/review/index')
            ->where('isEligible', false)
            ->where('existingReview.rate', 4)
            ->where('existingReview.description', 'Tepung kering dan bersih.')
            ->where('existingReview.imageUrls.0', Storage::url('customers/reviews/foto.jpg'))
            ->where('existingReview.createdAt', fn ($value) => is_string($value))
        );
});

test('submits a valid review with images', function () {
    Storage::fake('public');
    [$user, $customer, $address] = createReviewCustomer();
    $pool = createReviewPool();
    $participant = createReviewParticipant($customer, $address, $pool);

    $this->actingAs($user)
        ->post(route('customer.orders.review.store', $participant), [
            'rate' => 5,
            'description' => 'Tepung kering dan bersih, kemasan rapi.',
            'images' => [
                UploadedFile::fake()->image('foto1.jpg', 400, 400),
                UploadedFile::fake()->image('foto2.png', 400, 400),
            ],
        ])
        ->assertRedirect(route('customer.orders.show', $participant))
        ->assertSessionHas('success', 'Ulasan terkirim. Terima kasih!')
        ->assertSessionHasNoErrors();

    $review = ProductReview::query()->firstOrFail();
    expect($review->product_id)->toBe($pool->product_id)
        ->and($review->customer_id)->toBe($customer->id)
        ->and($review->rate)->toBe(5)
        ->and($review->description)->toBe('Tepung kering dan bersih, kemasan rapi.')
        ->and($review->images()->count())->toBe(2);

    foreach ($review->images as $image) {
        expect($image->image_path)->toStartWith('customers/reviews/');
        Storage::disk('public')->assertExists($image->image_path);
    }
});

test('existing review exposes image urls through Storage::url', function () {
    Storage::fake('public');
    [$user, $customer, $address] = createReviewCustomer();
    $pool = createReviewPool();
    $participant = createReviewParticipant($customer, $address, $pool);

    $this->actingAs($user)
        ->post(route('customer.orders.review.store', $participant), [
            'rate' => 4,
            'description' => 'Bagus.',
            'images' => [UploadedFile::fake()->image('foto.jpg', 400, 400)],
        ])
        ->assertSessionHasNoErrors();

    $path = ReviewImage::query()->firstOrFail()->image_path;

    $this->actingAs($user)
        ->get(route('customer.orders.review', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('existingReview.imageUrls.0', Storage::url($path))
        );
});

test('validates required rating and rating range', function () {
    Storage::fake('public');
    [$user, $customer, $address] = createReviewCustomer();
    $participant = createReviewParticipant($customer, $address, createReviewPool());

    $this->actingAs($user)
        ->post(route('customer.orders.review.store', $participant), [])
        ->assertSessionHasErrors('rate');

    foreach ([0, 6] as $rate) {
        $this->actingAs($user)
            ->post(route('customer.orders.review.store', $participant), ['rate' => $rate])
            ->assertSessionHasErrors('rate');
    }

    expect(ProductReview::query()->count())->toBe(0);
});

test('rejects description longer than 1000 characters', function () {
    Storage::fake('public');
    [$user, $customer, $address] = createReviewCustomer();
    $participant = createReviewParticipant($customer, $address, createReviewPool());

    $this->actingAs($user)
        ->post(route('customer.orders.review.store', $participant), [
            'rate' => 5,
            'description' => str_repeat('a', 1001),
        ])
        ->assertSessionHasErrors('description');

    expect(ProductReview::query()->count())->toBe(0);
});

test('rejects more than five images', function () {
    Storage::fake('public');
    [$user, $customer, $address] = createReviewCustomer();
    $participant = createReviewParticipant($customer, $address, createReviewPool());

    $images = array_map(
        fn (int $index): UploadedFile => UploadedFile::fake()->image("foto{$index}.jpg", 100, 100),
        range(1, 6),
    );

    $this->actingAs($user)
        ->post(route('customer.orders.review.store', $participant), [
            'rate' => 5,
            'images' => $images,
        ])
        ->assertSessionHasErrors('images');

    expect(ProductReview::query()->count())->toBe(0)
        ->and(ReviewImage::query()->count())->toBe(0);
});

test('rejects non-image and oversized images', function () {
    Storage::fake('public');
    [$user, $customer, $address] = createReviewCustomer();
    $participant = createReviewParticipant($customer, $address, createReviewPool());

    $this->actingAs($user)
        ->post(route('customer.orders.review.store', $participant), [
            'rate' => 5,
            'images' => [UploadedFile::fake()->create('dokumen.pdf', 100, 'application/pdf')],
        ])
        ->assertSessionHasErrors('images.0');

    $this->actingAs($user)
        ->post(route('customer.orders.review.store', $participant), [
            'rate' => 5,
            'images' => [UploadedFile::fake()->image('besar.jpg')->size(5121)],
        ])
        ->assertSessionHasErrors('images.0');

    expect(ProductReview::query()->count())->toBe(0)
        ->and(ReviewImage::query()->count())->toBe(0);
});

test('rejects duplicate review submit without creating a duplicate', function () {
    Storage::fake('public');
    [$user, $customer, $address] = createReviewCustomer();
    $pool = createReviewPool();
    $participant = createReviewParticipant($customer, $address, $pool);

    ProductReview::query()->create([
        'product_id' => $pool->product_id,
        'customer_id' => $customer->id,
        'rate' => 5,
        'description' => 'Sudah diulas.',
    ]);

    $this->actingAs($user)
        ->post(route('customer.orders.review.store', $participant), [
            'rate' => 4,
            'description' => 'Ulasan kedua.',
            'images' => [UploadedFile::fake()->image('foto.jpg', 100, 100)],
        ])
        ->assertRedirect(route('customer.orders.show', $participant))
        ->assertSessionHas('info');

    expect(ProductReview::query()->count())->toBe(1)
        ->and(ReviewImage::query()->count())->toBe(0)
        ->and(Storage::disk('public')->allFiles())->toBe([]);
});

test('rejects post from a participant that is not completed', function () {
    Storage::fake('public');
    [$user, $customer, $address] = createReviewCustomer();
    $participant = createReviewParticipant($customer, $address, createReviewPool(), [
        'status' => ParticipantStatus::Fulfilling,
    ]);

    $this->actingAs($user)
        ->post(route('customer.orders.review.store', $participant), [
            'rate' => 5,
            'description' => 'Belum diterima.',
            'images' => [UploadedFile::fake()->image('foto.jpg', 100, 100)],
        ])
        ->assertSessionHasErrors('review');

    expect(ProductReview::query()->count())->toBe(0)
        ->and(ReviewImage::query()->count())->toBe(0)
        ->and(Storage::disk('public')->allFiles())->toBe([]);
});

test('delivery acceptance creates a customer notification with a review action', function () {
    [$user, $customer, $address] = createReviewCustomer();
    $participant = createReviewParticipant($customer, $address, createReviewPool(), [
        'status' => ParticipantStatus::Fulfilling,
    ]);
    $delivery = createReviewDelivery($participant, [
        'delivery_status' => DeliveryStatus::Shipped,
        'delivered_at' => null,
    ]);

    app(DeliveryAndRefundService::class)->updateDeliveryStatus(
        $delivery,
        DeliveryStatus::Delivered,
        'Pesanan diterima.',
    );

    $notification = Notification::query()
        ->where('user_id', $user->id)
        ->sole();

    expect($notification->user_id)->toBe($user->id)
        ->and($notification->pool_id)->toBe($participant->pool_id)
        ->and($notification->notification_type)->toBe('DELIVERY_DELIVERED');

    $this->actingAs($user)
        ->get(route('customer.notifications.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/notifications/index')
            ->where('notifications.data.0.title', 'Pesanan Diterima')
            ->where('notifications.data.0.cta.label', 'Tulis Ulasan')
            ->where('notifications.data.0.cta.url', route('customer.orders.review', $participant))
            ->where('notificationCount', 1));
});

test('customer notifications do not expose another customers records', function () {
    [$user, $customer] = createReviewCustomer();
    [, $otherCustomer] = createReviewCustomer('Customer Lain');
    $pool = createReviewPool();

    Notification::query()->create([
        'user_id' => $otherCustomer->user_id,
        'pool_id' => $pool->id,
        'title' => 'Pesanan Diterima',
        'message' => 'Pesanan sudah diterima.',
        'notification_type' => 'DELIVERY_DELIVERED',
    ]);

    $this->actingAs($user)
        ->get(route('customer.notifications.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/notifications/index')
            ->has('notifications.data', 0));
});
