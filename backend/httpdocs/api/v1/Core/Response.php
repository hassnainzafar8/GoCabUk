<?php

declare(strict_types=1);

namespace GoCab\Core;

/**
 * Unified JSON API response helper with strict security headers and origin-checked CORS.
 */
final class Response
{
    public static function applySecurityHeaders(Config $config): void
    {
        header('X-Content-Type-Options: nosniff');
        header('X-Frame-Options: DENY');
        header('Referrer-Policy: same-origin');
        header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
        header('Pragma: no-cache');
        header('X-Robots-Tag: noindex, nofollow');

        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        if ($origin !== '' && in_array($origin, $config->allowedOrigins(), true)) {
            header('Access-Control-Allow-Origin: ' . $origin);
            header('Access-Control-Allow-Credentials: true');
            header('Vary: Origin');
            header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
            header('Access-Control-Allow-Headers: Content-Type, Authorization, X-CSRF-Token');
            header('Access-Control-Max-Age: 600');
        }
    }

    /** @param mixed $data */
    public static function ok(mixed $data = null, int $status = 200): never
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => true, 'data' => $data], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        exit;
    }

    /** @param array<string, string>|null $fields */
    public static function error(string $code, string $message, int $status = 400, ?array $fields = null): never
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        $payload = [
            'ok' => false,
            'error' => [
                'code' => $code,
                'message' => $message,
            ],
        ];
        if ($fields !== null && $fields !== []) {
            $payload['error']['fields'] = $fields;
        }
        echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        exit;
    }

    /** @return array<string, mixed> */
    public static function readJsonBody(int $maxBytes = 131072): array
    {
        $contentLength = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
        if ($contentLength > $maxBytes) {
            self::error('payload_too_large', 'Request body exceeds allowed size.', 413);
        }

        $raw = file_get_contents('php://input', false, null, 0, $maxBytes + 1);
        if ($raw === false || trim($raw) === '') {
            return [];
        }
        if (strlen($raw) > $maxBytes) {
            self::error('payload_too_large', 'Request body exceeds allowed size.', 413);
        }

        $decoded = json_decode($raw, true);
        if (!is_array($decoded)) {
            self::error('invalid_json', 'Request body must be valid JSON.', 400);
        }
        return $decoded;
    }
}
