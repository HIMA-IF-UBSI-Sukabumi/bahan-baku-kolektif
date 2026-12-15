<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\StoreProductReviewRequest;
use App\Models\Customer;
use App\Models\PoolParticipant;
use App\Models\User;
use App\Services\CustomerAccountService;
use App\Services\CustomerReviewService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;

class ReviewController extends Controller
{
    public function __construct(
        private readonly CustomerReviewService $reviews,
        private readonly CustomerAccountService $account,
    ) {}

    public function show(Request $request, PoolParticipant $participant): Response
    {
        $user = $this->user($request);
        $customer = $this->customer($request);

        abort_unless($participant->customer_id === $customer->id, 404);

        return Inertia::render('customer/orders/review/index', [
            ...$this->reviews->getPageData($participant, $customer),
            'orderDetailUrl' => route('customer.orders.show', $participant),
            'notificationCount' => $this->account->notificationCount($user),
        ]);
    }

    public function store(StoreProductReviewRequest $request, PoolParticipant $participant): RedirectResponse
    {
        $this->user($request);
        $customer = $this->customer($request);

        abort_unless($participant->customer_id === $customer->id, 404);

        try {
            $result = $this->reviews->store($participant, $customer, [
                'rate' => (int) $request->validated('rate'),
                'description' => $request->validated('description'),
                'images' => $request->file('images', []),
            ]);
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['review' => $exception->getMessage()]);
        }

        if ($result === 'duplicate') {
            return redirect()
                ->route('customer.orders.show', $participant)
                ->with('info', 'Kamu sudah memberikan ulasan untuk produk ini.');
        }

        return redirect()
            ->route('customer.orders.show', $participant)
            ->with('success', 'Ulasan terkirim. Terima kasih!');
    }

    private function customer(Request $request): Customer
    {
        $user = $request->user();
        $customer = $user instanceof User ? $user->customer : null;

        abort_unless($customer instanceof Customer, 403);

        return $customer;
    }

    private function user(Request $request): User
    {
        $user = $request->user();

        abort_unless($user instanceof User, 403);

        return $user;
    }
}
