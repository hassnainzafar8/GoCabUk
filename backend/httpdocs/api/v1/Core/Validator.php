<?php

declare(strict_types=1);

namespace GoCab\Core;

/**
 * Reusable server-side input validator for GO CAB UK API endpoints.
 */
final class Validator
{
    /** @var array<string, string> */
    private array $errors = [];

    /** @return array<string, string> */
    public function errors(): array
    {
        return $this->errors;
    }

    public function fails(): bool
    {
        return $this->errors !== [];
    }

    public function string(
        mixed $value,
        string $field,
        string $label,
        int $min = 1,
        int $max = 255,
        bool $required = true
    ): string {
        $trimmed = trim(is_string($value) ? $value : '');
        if ($trimmed === '') {
            if ($required) {
                $this->errors[$field] = "{$label} is required.";
            }
            return '';
        }
        $len = mb_strlen($trimmed, 'UTF-8');
        if ($len < $min) {
            $this->errors[$field] = "{$label} must be at least {$min} characters.";
        } elseif ($len > $max) {
            $this->errors[$field] = "{$label} must be {$max} characters or fewer.";
        }
        return $trimmed;
    }

    public function email(mixed $value, string $field, string $label = 'Email address', bool $required = true): string
    {
        $trimmed = strtolower(trim(is_string($value) ? $value : ''));
        if ($trimmed === '') {
            if ($required) {
                $this->errors[$field] = "{$label} is required.";
            }
            return '';
        }
        if (strlen($trimmed) > 191 || !filter_var($trimmed, FILTER_VALIDATE_EMAIL)) {
            $this->errors[$field] = "Please enter a valid {$label}.";
        }
        return $trimmed;
    }

    public function phone(mixed $value, string $field, string $label = 'Phone number', bool $required = true): string
    {
        $trimmed = trim(is_string($value) ? $value : '');
        if ($trimmed === '') {
            if ($required) {
                $this->errors[$field] = "{$label} is required.";
            }
            return '';
        }
        $digits = preg_replace('/\D+/', '', $trimmed) ?? '';
        if (strlen($trimmed) > 40 || strlen($digits) < 7 || strlen($digits) > 15) {
            $this->errors[$field] = "Please enter a valid {$label}.";
        }
        return $trimmed;
    }

    public function intRange(
        mixed $value,
        string $field,
        string $label,
        int $min,
        int $max,
        bool $required = true
    ): int {
        if ($value === null || $value === '') {
            if ($required) {
                $this->errors[$field] = "{$label} is required.";
            }
            return 0;
        }
        if (filter_var($value, FILTER_VALIDATE_INT) === false) {
            $this->errors[$field] = "{$label} must be a whole number.";
            return 0;
        }
        $int = (int) $value;
        if ($int < $min || $int > $max) {
            $this->errors[$field] = "{$label} must be between {$min} and {$max}.";
        }
        return $int;
    }

    /** @param list<string> $allowed */
    public function enum(mixed $value, string $field, string $label, array $allowed, bool $required = true): string
    {
        $trimmed = trim(is_string($value) ? $value : '');
        if ($trimmed === '') {
            if ($required) {
                $this->errors[$field] = "{$label} is required.";
            }
            return '';
        }
        if (!in_array($trimmed, $allowed, true)) {
            $this->errors[$field] = "Selected {$label} is invalid.";
        }
        return $trimmed;
    }

    public function date(
        mixed $value,
        string $field,
        string $label,
        bool $required = true,
        bool $notPast = false,
        string $timezone = 'UTC'
    ): string {
        $trimmed = trim(is_string($value) ? $value : '');
        if ($trimmed === '') {
            if ($required) {
                $this->errors[$field] = "{$label} is required.";
            }
            return '';
        }
        $tz = new \DateTimeZone($timezone);
        $dt = \DateTimeImmutable::createFromFormat('!Y-m-d', $trimmed, $tz);
        if (!$dt || $dt->format('Y-m-d') !== $trimmed) {
            $this->errors[$field] = "{$label} must be a valid YYYY-MM-DD date.";
            return '';
        }
        if ($notPast) {
            $today = (new \DateTimeImmutable('now', $tz))->format('Y-m-d');
            if ($trimmed < $today) {
                $this->errors[$field] = "{$label} cannot be in the past.";
            }
        }
        return $trimmed;
    }

    /**
     * Checks that a YYYY-MM-DD + HH:MM local datetime is not in the past for the given timezone.
     * Correctly handles Europe/London GMT/BST transitions and dates around midnight.
     */
    public function dateTimeNotPast(
        string $date,
        string $time,
        string $dateField,
        string $timeField,
        string $label,
        string $timezone = 'Europe/London'
    ): void {
        if ($date === '' || $time === '' || isset($this->errors[$dateField]) || isset($this->errors[$timeField])) {
            return;
        }
        $tz = new \DateTimeZone($timezone);
        $now = new \DateTimeImmutable('now', $tz);
        $today = $now->format('Y-m-d');
        if ($date < $today) {
            $this->errors[$dateField] = "{$label} date cannot be in the past (UK time).";
            return;
        }
        if ($date === $today) {
            $scheduled = \DateTimeImmutable::createFromFormat('!Y-m-d H:i', "{$date} {$time}", $tz);
            if ($scheduled !== false && $scheduled->getTimestamp() <= $now->getTimestamp()) {
                $this->errors[$timeField] = "{$label} time must be in the future (UK time).";
            }
        }
    }

    public function decimalRange(
        mixed $value,
        string $field,
        string $label,
        float $min,
        float $max,
        bool $required = false
    ): float {
        if ($value === null || $value === '') {
            if ($required) {
                $this->errors[$field] = "{$label} is required.";
            }
            return 0.0;
        }
        if (!is_numeric($value) || !is_finite((float) $value)) {
            $this->errors[$field] = "{$label} must be a valid amount.";
            return 0.0;
        }
        $num = round((float) $value, 2);
        if ($num < $min || $num > $max) {
            $this->errors[$field] = "{$label} must be between {$min} and {$max}.";
        }
        return $num;
    }

    public function time(mixed $value, string $field, string $label, bool $required = true): string
    {
        $trimmed = trim(is_string($value) ? $value : '');
        if ($trimmed === '') {
            if ($required) {
                $this->errors[$field] = "{$label} is required.";
            }
            return '';
        }
        if (!preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/', $trimmed)) {
            $this->errors[$field] = "{$label} must be a valid HH:MM time.";
        }
        return $trimmed;
    }

    /**
     * Validates an internal path or external http(s) URL.
     * Strictly rejects control characters, backslashes, and protocol-relative URLs (`//`).
     *
     * @param list<string>|null $allowedHosts Optional lower-cased host allow-list for absolute URLs.
     */
    public function safeUrlOrPath(
        mixed $value,
        string $field,
        string $label = 'URL',
        bool $required = false,
        ?array $allowedHosts = null
    ): string {
        $trimmed = trim(is_string($value) ? $value : '');
        if ($trimmed === '') {
            if ($required) {
                $this->errors[$field] = "{$label} is required.";
            }
            return '';
        }
        if (preg_match('/[\x00-\x1F\x7F]/', $trimmed) === 1 || str_contains($trimmed, '\\')) {
            $this->errors[$field] = "{$label} contains invalid characters.";
            return '';
        }
        if (str_starts_with($trimmed, '//')) {
            $this->errors[$field] = "{$label} cannot use a protocol-relative URL.";
            return '';
        }
        if (str_starts_with($trimmed, '/')) {
            return $trimmed;
        }
        $scheme = strtolower((string) parse_url($trimmed, PHP_URL_SCHEME));
        $host = strtolower((string) parse_url($trimmed, PHP_URL_HOST));
        if (!in_array($scheme, ['http', 'https'], true) || $host === '' || !filter_var($trimmed, FILTER_VALIDATE_URL)) {
            $this->errors[$field] = "{$label} must start with https://, http://, or a single /.";
            return '';
        }
        if ($allowedHosts !== null && !in_array($host, array_map('strtolower', $allowedHosts), true)) {
            $this->errors[$field] = "{$label} host is not permitted.";
            return '';
        }
        return $trimmed;
    }

    /**
     * Validates a redirect target (internal single-slash path or explicitly approved host only).
     *
     * @param list<string> $allowedHosts
     */
    public function safeRedirectTarget(mixed $value, string $field, array $allowedHosts, string $label = 'Redirect target'): string
    {
        return $this->safeUrlOrPath($value, $field, $label, true, $allowedHosts);
    }

    public function addError(string $field, string $message): void
    {
        $this->errors[$field] = $message;
    }
}
