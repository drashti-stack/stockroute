<?php
$frontend = env('FRONTEND_URL');
$origins = array_values(array_unique(array_filter([
    'http://127.0.0.1:8000',
    'http://localhost:8000',
    'http://127.0.0.1:5173',
    'http://localhost:5173',
    $frontend,
])));
return [
    'paths' => ['api/*'],
    'allowed_methods' => ['*'],
    'allowed_origins' => $origins,
    'allowed_origins_patterns' => ['#^https://.*\.vercel\.app$#', '#^https://.*#'],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 86400,
    'supports_credentials' => false,
];
