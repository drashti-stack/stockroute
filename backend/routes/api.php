<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\{AuthController,MasterController,PickupController,DeliveryController,StatsController};

Route::get('/health', fn () => [
    'status' => 'ok',
    'app' => 'StockRoute',
    'time' => now()->toDateTimeString(),
]);

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/dashboard', [StatsController::class, 'dashboard']);
    Route::get('/reports/daily', [StatsController::class, 'dailyReport']);

    Route::get('/products', [MasterController::class, 'products']);
    Route::post('/products', [MasterController::class, 'storeProduct']);
    Route::put('/products/{product}', [MasterController::class, 'updateProduct']);
    Route::delete('/products/{product}', [MasterController::class, 'destroyProduct']);

    Route::get('/trucks', [MasterController::class, 'trucks']);
    Route::post('/trucks', [MasterController::class, 'storeTruck']);
    Route::put('/trucks/{truck}', [MasterController::class, 'updateTruck']);
    Route::delete('/trucks/{truck}', [MasterController::class, 'destroyTruck']);

    Route::get('/drivers', [MasterController::class, 'drivers']);
    Route::post('/drivers', [MasterController::class, 'storeDriver']);
    Route::put('/drivers/{driver}', [MasterController::class, 'updateDriver']);
    Route::delete('/drivers/{driver}', [MasterController::class, 'destroyDriver']);

    Route::get('/shops', [MasterController::class, 'shops']);
    Route::post('/shops', [MasterController::class, 'storeShop']);
    Route::put('/shops/{shop}', [MasterController::class, 'updateShop']);
    Route::delete('/shops/{shop}', [MasterController::class, 'destroyShop']);

    Route::apiResource('pickups', PickupController::class);
    Route::apiResource('deliveries', DeliveryController::class);
});
