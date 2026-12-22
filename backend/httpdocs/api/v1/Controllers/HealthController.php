<?php

declare(strict_types=1);

namespace GoCab\Controllers;

use GoCab\Core\Config;
use GoCab\Core\Database;
use GoCab\Core\Response;

/**
 * Non-sensitive health endpoint for deployment verification (never leaks credentials or server internals).
 */
final class HealthController
{
    public function __construct(private readonly Config $config)
    {
    }

    public function show(): never
    {
        $dbConnected = false;
        try {
            $pdo = Database::connect($this->config);
            $pdo->query('SELECT 1');
            $dbConnected = true;
        } catch (\Throwable $e) {
            $this->config->logError('Health check DB connection failed', $e);
        }

        Response::ok([
            'service' => 'GO CAB UK API',
            'api_version' => 'v1',
            'status' => $dbConnected ? 'ok' : 'degraded',
            'database' => $dbConnected ? 'connected' : 'unavailable',
            'timestamp' => gmdate('c'),
        ], $dbConnected ? 200 : 503);
    }
}
