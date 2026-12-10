<?php

use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\LogoutController;
use App\Http\Controllers\Auth\RegisterController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::get('/register', [RegisterController::class, 'create'])
    ->middleware('guest')
    ->name('register');
Route::post('/register', [RegisterController::class, 'store'])
    ->middleware('guest')
    ->name('register.store');

Route::get('/login', [LoginController::class, 'create'])
    ->middleware('guest')
    ->name('login');
Route::post('/login', [LoginController::class, 'store'])
    ->middleware('guest')
    ->name('login.store');

Route::inertia('/forgot-password', 'login/forgot-password')
    ->middleware('guest')
    ->name('password.request');

Route::inertia('/dashboard', 'dashboard')
    ->middleware('auth')
    ->name('dashboard');

Route::inertia('/customer/layout-preview', 'customer/layout-preview')
    ->name('customer.layout-preview');

Route::post('/logout', LogoutController::class)
    ->middleware('auth')
    ->name('logout');
