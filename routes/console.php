<?php

use App\Services\DeliveryAndRefundService;
use App\Services\PoolReservationService;
use App\Services\SupplierPoolService;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('app:expire-reservations', function (PoolReservationService $service): void {
    $count = $service->expireReservations();
    $this->info("Expired {$count} reservation(s).");
})->purpose('Expire unpaid pool reservations and release quota');

Artisan::command('app:send-reservation-reminders', function (PoolReservationService $service): void {
    $count = $service->sendReservationReminders();
    $this->info("Sent {$count} reservation reminder(s).");
})->purpose('Notify customers when a pending pool reservation is about to expire');

Artisan::command('app:process-delivery-retries-and-refunds', function (DeliveryAndRefundService $service): void {
    $count = $service->processRetriesAndRefunds();
    $this->info("Processed {$count} refund(s).");
})->purpose('Process failed delivery retries and idempotent refunds');

Artisan::command('app:process-refunds', function (DeliveryAndRefundService $service): void {
    $count = $service->completeProcessingRefunds();
    $this->info("Completed {$count} refund(s).");
})->purpose('Complete simulated processing refunds');

Artisan::command('app:notify-pool-deadlines', function (SupplierPoolService $service): void {
    $count = $service->notifyDeadlineReached();
    $this->info("Notified {$count} pool deadline(s).");
})->purpose('Notify suppliers about reached pool deadlines and 24h extension window');

Schedule::command('app:expire-reservations')->everyMinute();
Schedule::command('app:send-reservation-reminders')->everyMinute()->withoutOverlapping();
Schedule::command('app:process-delivery-retries-and-refunds')->everyFiveMinutes();
Schedule::command('app:process-refunds')->everyMinute()->withoutOverlapping();
Schedule::command('app:notify-pool-deadlines')->everyFifteenMinutes()->withoutOverlapping();
