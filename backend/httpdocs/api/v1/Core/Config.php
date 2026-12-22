<?php

declare(strict_types=1);

namespace GoCab\Core;

use RuntimeException;

/**
 * Loads private production configuration strictly from outside httpdocs/.
 * Verifies open_basedir access cleanly without leaking paths or secrets publicly.
 */
final class Config
{
    /** @var array<string, mixed> */
    private array $data;
    private string $configDir;

    /** @param array<string, mixed> $data */
    private function __construct(array $data, string $configDir = '')
    {
        $this->data = $data;
        $this->configDir = $configDir;
    }

    public static function isStagingRequest(): bool
    {
        $envFlag = strtolower(trim((string) getenv('GOCAB_ENV')));
        if ($envFlag === 'staging') {
            return true;
        }
        $hostHeader = strtolower(trim((string) ($_SERVER['HTTP_HOST'] ?? $_SERVER['SERVER_NAME'] ?? '')));
        $host = explode(':', $hostHeader)[0];
        return $host === 'staging.gocabuk.co.uk';
    }

    public static function load(?string $explicitPath = null): self
    {
        $isStaging = self::isStagingRequest();
        $envConfigPath = trim((string) getenv('GOCAB_CONFIG_PATH'));

        if ($explicitPath !== null) {
            $candidates = [$explicitPath];
        } elseif ($envConfigPath !== '') {
            $candidates = [$envConfigPath];
        } elseif ($isStaging) {
            // Staging MUST ONLY load staging-private/config.php (never fall back to production private/config.php).
            $candidates = [
                // Layout A: /var/www/vhosts/gocabuk.co.uk/staging.gocabuk.co.uk/api/v1/Core
                dirname(__DIR__, 4) . '/staging-private/config.php',
                // Layout B: /var/www/vhosts/gocabuk.co.uk/staging.gocabuk.co.uk/httpdocs/api/v1/Core
                dirname(__DIR__, 5) . '/staging-private/config.php',
                // Repository development fallback: backend/staging-private/config.php
                dirname(__DIR__, 3) . '/staging-private/config.php',
            ];
        } else {
            $candidates = [
                // Standard Plesk layout: /var/www/vhosts/gocabuk.co.uk/private/config.php
                dirname(__DIR__, 4) . '/private/config.php',
                // Repository development fallback: backend/private/config.php
                dirname(__DIR__, 3) . '/private/config.php',
            ];
        }

        foreach ($candidates as $path) {
            if (@is_file($path) && @is_readable($path)) {
                $loaded = require $path;
                if (!is_array($loaded)) {
                    throw new RuntimeException('Configuration file did not return an array.');
                }
                if ($isStaging) {
                    $dbName = (string) ($loaded['database']['name'] ?? '');
                    $appEnv = strtolower((string) ($loaded['app']['env'] ?? ''));
                    if ($dbName === 'gocabuk_cms' || $appEnv === 'production') {
                        throw new RuntimeException('Refusing to load production configuration or database on staging.');
                    }
                }
                return new self($loaded, dirname($path));
            }
        }

        if ($isStaging) {
            throw new RuntimeException(
                'Staging configuration file not found or blocked by open_basedir. '
                . 'Place config.php in staging-private/ outside the webroot and verify open_basedir.'
            );
        }

        throw new RuntimeException(
            'Private configuration file not found or blocked by open_basedir. '
            . 'Place config.php outside httpdocs/ and verify Plesk open_basedir includes {WEBSPACEROOT}/private/.'
        );
    }

    public function get(string $dotKey, mixed $default = null): mixed
    {
        $segments = explode('.', $dotKey);
        $current = $this->data;
        foreach ($segments as $segment) {
            if (!is_array($current) || !array_key_exists($segment, $current)) {
                return $default;
            }
            $current = $current[$segment];
        }
        return $current;
    }

    public function isDebug(): bool
    {
        return (bool) $this->get('app.debug', false);
    }

    public function isStaging(): bool
    {
        return strtolower((string) $this->get('app.env', '')) === 'staging' || self::isStagingRequest();
    }

    public function privateDir(): string
    {
        if ($this->configDir !== '') {
            return $this->configDir;
        }
        $folder = self::isStagingRequest() ? 'staging-private' : 'private';
        return dirname(__DIR__, 4) . '/' . $folder;
    }

    public function appSecret(): string
    {
        $secret = (string) $this->get('app.app_secret', '');
        if ($secret === '' || str_starts_with($secret, 'REPLACE_WITH_')) {
            throw new RuntimeException('app.app_secret must be set to a random secret in private configuration.');
        }
        return $secret;
    }

    /** @return list<string> */
    public function allowedOrigins(): array
    {
        $origins = $this->get('app.allowed_origins', []);
        return is_array($origins) ? array_values(array_map('strval', $origins)) : [];
    }

    public function logError(string $message, ?\Throwable $error = null): void
    {
        $logDir = (string) $this->get('app.log_dir', '');
        if ($logDir === '' || (!is_dir($logDir) && !@mkdir($logDir, 0750, true))) {
            error_log('[GO CAB UK] ' . $message . ($error ? ' | ' . $error->getMessage() : ''));
            return;
        }
        $line = sprintf(
            "[%s] %s%s\n",
            gmdate('c'),
            $message,
            $error ? sprintf(' | %s: %s (%s:%d)', $error::class, $error->getMessage(), basename($error->getFile()), $error->getLine()) : ''
        );
        @file_put_contents($logDir . '/api-' . gmdate('Y-m-d') . '.log', $line, FILE_APPEND | LOCK_EX);
    }
}
