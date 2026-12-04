<?php
$frontend = env('FRONTEND_URL');
$origins = array_values(array_filter([
    'http://127.0.0.1:5173',
    'http://localhost:5173',
    $frontend,
]));
// Also allow any *.vercel.app preview / production host
return [
    'paths' => ['api/*'],
    'allowed_methods' => ['*'],
    'allowed_origins' => $origins,
    'allowed_origins_patterns' => [
        '#^https://.*\.vercel\.app$#',
    ],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => false,
];
