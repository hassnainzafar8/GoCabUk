<?php

declare(strict_types=1);

namespace GoCab\Core;

use InvalidArgumentException;

/**
 * Atomic file-based cache foundation stored strictly outside public `httpdocs/`.
 *
 * Security & correctness invariants:
 *   - Cache keys are strictly SHA-256 hashes of normalized canonical paths or fixed
 *     fragment names — preview tokens, query strings, and auth data NEVER enter cache keys.
 *   - All writes are atomic (`temp file -> chmod 0640 -> rename`).
 *   - Path resolution verifies strict containment inside `cacheDir`.
 *   - Phase 5B foundation only: not yet wired into `backend/httpdocs/index.php` (Phase 5C).
 */
final class CacheManager
{
    private readonly string $cacheDir;
    private readonly bool $enabled;

    public function __construct(string $cacheDir, bool $enabled = false)
    {
        $this->cacheDir = rtrim($cacheDir, '/\\');
        $this->enabled = $enabled;
    }

    public function isEnabled(): bool
    {
        return $this->enabled;
    }

    /**
     * Determines whether a request may read/write public page cache.
     *
     * @param array<string, mixed> $queryParams
     */
    public static function isCacheableRequest(
        string $method,
        array $queryParams,
        bool $hasPreviewToken,
        bool $isAuthenticated
    ): bool {
        $m = strtoupper($method);
        if ($m !== 'GET' && $m !== 'HEAD') {
            return false;
        }
        if ($hasPreviewToken || $isAuthenticated || $queryParams !== []) {
            return false;
        }
        return true;
    }

    public function pageCacheKey(string $normalizedPath): string
    {
        $path = trim($normalizedPath);
        if ($path === '' || !str_starts_with($path, '/') || str_contains($path, '?') || str_contains($path, '#') || str_contains($path, "\0")) {
            throw new InvalidArgumentException('Cache key requires a normalized path without query string or fragment.');
        }
        return hash('sha256', $path);
    }

    public function getPage(string $normalizedPath, int $maxAgeSeconds = 300): ?string
    {
        if (!$this->enabled) {
            return null;
        }
        $file = $this->resolveSafePath('pages', $this->pageCacheKey($normalizedPath) . '.html');
        if ($file === null || !is_file($file) || !is_readable($file)) {
            return null;
        }
        $mtime = @filemtime($file);
        if ($mtime === false || (time() - $mtime) > $maxAgeSeconds) {
            return null;
        }
        $content = @file_get_contents($file);
        return is_string($content) ? $content : null;
    }

    public function putPage(string $normalizedPath, string $html): bool
    {
        if (!$this->enabled) {
            return false;
        }
        $file = $this->resolveSafePath('pages', $this->pageCacheKey($normalizedPath) . '.html', true);
        if ($file === null) {
            return false;
        }
        return $this->writeAtomic($file, $html);
    }

    public function invalidatePage(string $normalizedPath): bool
    {
        $file = $this->resolveSafePath('pages', $this->pageCacheKey($normalizedPath) . '.html');
        if ($file === null || !is_file($file)) {
            return false;
        }
        return @unlink($file);
    }

    public function invalidateAllPages(): int
    {
        return $this->clearSubdir('pages', '.html');
    }

    public function getFragment(string $name, int $maxAgeSeconds = 600): ?string
    {
        if (!$this->enabled) {
            return null;
        }
        $file = $this->resolveSafePath('fragments', $this->validateFragmentName($name) . '.json');
        if ($file === null || !is_file($file) || !is_readable($file)) {
            return null;
        }
        $mtime = @filemtime($file);
        if ($mtime === false || (time() - $mtime) > $maxAgeSeconds) {
            return null;
        }
        $content = @file_get_contents($file);
        return is_string($content) ? $content : null;
    }

    public function putFragment(string $name, string $json): bool
    {
        if (!$this->enabled) {
            return false;
        }
        $file = $this->resolveSafePath('fragments', $this->validateFragmentName($name) . '.json', true);
        if ($file === null) {
            return false;
        }
        return $this->writeAtomic($file, $json);
    }

    public function invalidateFragment(string $name): bool
    {
        $file = $this->resolveSafePath('fragments', $this->validateFragmentName($name) . '.json');
        if ($file === null || !is_file($file)) {
            return false;
        }
        return @unlink($file);
    }

    public function clearAll(): int
    {
        return $this->clearSubdir('pages', '.html') + $this->clearSubdir('fragments', '.json');
    }

    private function validateFragmentName(string $name): string
    {
        if (preg_match('/^[a-z0-9_\-]{1,64}$/', $name) !== 1) {
            throw new InvalidArgumentException('Invalid fragment cache name.');
        }
        return $name;
    }

    private function resolveSafePath(string $subdir, string $filename, bool $ensureDir = false): ?string
    {
        if ($subdir !== 'pages' && $subdir !== 'fragments') {
            return null;
        }
        $targetDir = $this->cacheDir . DIRECTORY_SEPARATOR . $subdir;
        if ($ensureDir && !is_dir($targetDir) && !@mkdir($targetDir, 0750, true)) {
            return null;
        }
        $baseReal = realpath($this->cacheDir);
        $dirReal = realpath($targetDir);
        if ($baseReal === false || $dirReal === false) {
            return null;
        }
        if (!str_starts_with($dirReal, $baseReal . DIRECTORY_SEPARATOR)) {
            return null;
        }
        if (basename($filename) !== $filename || str_contains($filename, '..')) {
            return null;
        }
        return $dirReal . DIRECTORY_SEPARATOR . $filename;
    }

    private function writeAtomic(string $destination, string $contents): bool
    {
        $dir = dirname($destination);
        $tmp = $dir . DIRECTORY_SEPARATOR . '.' . basename($destination) . '.tmp.' . bin2hex(random_bytes(6));
        $bytes = @file_put_contents($tmp, $contents, LOCK_EX);
        if ($bytes === false) {
            @unlink($tmp);
            return false;
        }
        @chmod($tmp, 0640);
        if (!@rename($tmp, $destination)) {
            @unlink($tmp);
            return false;
        }
        return true;
    }

    private function clearSubdir(string $subdir, string $suffix): int
    {
        $targetDir = $this->cacheDir . DIRECTORY_SEPARATOR . $subdir;
        $baseReal = realpath($this->cacheDir);
        $dirReal = realpath($targetDir);
        if ($baseReal === false || $dirReal === false || !str_starts_with($dirReal, $baseReal . DIRECTORY_SEPARATOR)) {
            return 0;
        }
        $removed = 0;
        $items = @scandir($dirReal);
        if (!is_array($items)) {
            return 0;
        }
        foreach ($items as $item) {
            if ($item === '.' || $item === '..' || !str_ends_with($item, $suffix)) {
                continue;
            }
            $full = $dirReal . DIRECTORY_SEPARATOR . $item;
            if (is_file($full) && @unlink($full)) {
                $removed++;
            }
        }
        return $removed;
    }
}
