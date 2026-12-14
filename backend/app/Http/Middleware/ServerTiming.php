<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

/**
 * Adds a Server-Timing header (visible in the browser's Network tab → Timing)
 * showing how long the request spent connecting to and querying the database.
 */
class ServerTiming
{
    public function handle(Request $request, Closure $next): Response
    {
        $start = microtime(true);
        $queries = 0;
        $queryMs = 0.0;
        $connectMs = null;

        DB::listen(function ($q) use (&$queries, &$queryMs) {
            $queries++;
            $queryMs += $q->time;
        });

        // Open the DB connection up front so its cost is measured on its own
        try {
            $t = microtime(true);
            DB::connection()->getPdo();
            $connectMs = (microtime(true) - $t) * 1000;
        } catch (\Throwable) {
            // Let the request itself report the error
        }

        $response = $next($request);

        $totalMs = (microtime(true) - $start) * 1000;
        $boot = defined('LARAVEL_START') ? ($start - LARAVEL_START) * 1000 : 0;

        $response->headers->set('Server-Timing', implode(', ', array_filter([
            sprintf('boot;dur=%.1f', $boot),
            $connectMs !== null ? sprintf('db-connect;dur=%.1f', $connectMs) : null,
            sprintf('db;desc="%d queries";dur=%.1f', $queries, $queryMs),
            sprintf('app;dur=%.1f', $totalMs),
        ])));

        return $response;
    }
}
