<?php

use Illuminate\Support\Facades\Route;

Route::get('/{any?}', function () {
    $index = public_path('spa/index.html');

    if (! file_exists($index)) {
        return response(
            'StockRoute UI is not built yet. From the project root run: cd frontend && npm install && npm run build',
            503,
            ['Content-Type' => 'text/plain; charset=UTF-8']
        );
    }

    return response(
        file_get_contents($index),
        200,
        [
            'Content-Type' => 'text/html; charset=UTF-8',
            'Cache-Control' => 'no-cache',
        ]
    );
})->where('any', '^(?!api).*$');
