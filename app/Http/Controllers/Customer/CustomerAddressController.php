<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\StoreCustomerAddressRequest;
use App\Http\Requests\Customer\UpdateCustomerAddressRequest;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\User;
use App\Services\CustomerAddressService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class CustomerAddressController extends Controller
{
    public function __construct(
        private readonly CustomerAddressService $addresses,
    ) {}

    public function store(StoreCustomerAddressRequest $request): RedirectResponse
    {
        $address = $this->addresses->create(
            $this->customer($request),
            $request->validated(),
        );

        return back()
            ->with('success', 'Alamat berhasil disimpan.')
            ->with('createdAddressId', $address->id);
    }

    public function update(
        UpdateCustomerAddressRequest $request,
        CustomerAddress $address,
    ): RedirectResponse {
        $this->ensureOwnership($request, $address);

        $this->addresses->update($address, $request->validated());

        return back()->with('success', 'Alamat berhasil disimpan.');
    }

    public function setDefault(
        Request $request,
        CustomerAddress $address,
    ): RedirectResponse {
        $this->ensureOwnership($request, $address);

        $this->addresses->setDefault($address);

        return back()->with('success', 'Alamat utama diperbarui.');
    }

    public function destroy(
        Request $request,
        CustomerAddress $address,
    ): RedirectResponse {
        $this->ensureOwnership($request, $address);

        $this->addresses->delete($address);

        return back()->with('success', 'Alamat dihapus.');
    }

    private function customer(Request $request): Customer
    {
        $user = $request->user();
        $customer = $user instanceof User ? $user->customer : null;

        abort_unless($customer instanceof Customer, 403);

        return $customer;
    }

    private function ensureOwnership(
        Request $request,
        CustomerAddress $address,
    ): void {
        abort_unless(
            $address->customer_id === $this->customer($request)->id,
            404,
        );
    }
}
