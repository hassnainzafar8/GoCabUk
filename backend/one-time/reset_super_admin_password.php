<?php

declare(strict_types=1);

/**
 * GO CAB UK — One-Time CLI-Only Super Admin Password Reset
 *
 * Target account: Hassnainzafar8@gmail.com (existing super_admin ONLY)
 *
 * Security guarantees:
 * - Refuses all non-CLI execution (HTTP requests immediately receive 403).
 * - Never accepts passwords via CLI arguments (prevents shell history / ps leaks).
 * - Loads production config strictly from outside httpdocs/ and verifies app.env === 'production'.
 * - Never prints passwords, password hashes, database credentials, or DSN/error traces.
 * - Updates only users.password_hash via password_hash(..., PASSWORD_DEFAULT).
 * - Never creates accounts, never modifies roles, and preserves all other user data.
 * - Revokes existing active sessions and marks unused password_resets tokens as used.
 * - Deletes itself immediately after a successful database commit.
 *
 * Upload temporarily OUTSIDE httpdocs/ (e.g. /var/www/vhosts/gocabuk.co.uk/private/reset_super_admin_password.php)
 * and execute via SSH using PHP 8.4 CLI:
 *   chmod 600 /var/www/vhosts/gocabuk.co.uk/private/reset_super_admin_password.php
 *   /opt/plesk/php/8.4/bin/php /var/www/vhosts/gocabuk.co.uk/private/reset_super_admin_password.php
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Forbidden: CLI execution only.\n");
}

const TARGET_EMAIL = 'hassnainzafar8@gmail.com';
const DEFAULT_PROD_CONFIG = '/var/www/vhosts/gocabuk.co.uk/private/config.php';

/**
 * Read a secret line from an interactive TTY with terminal echo disabled.
 */
function readHiddenLine(string $prompt): string
{
    fwrite(STDOUT, $prompt);
    $isUnix = DIRECTORY_SEPARATOR === '/' && function_exists('shell_exec');
    if ($isUnix) {
        @shell_exec('stty -echo');
    }
    try {
        $line = fgets(STDIN);
    } finally {
        if ($isUnix) {
            @shell_exec('stty echo');
        }
        fwrite(STDOUT, "\n");
    }
    if ($line === false) {
        fwrite(STDERR, "Error: Failed to read input from terminal.\n");
        exit(1);
    }
    return rtrim($line, "\r\n");
}

/**
 * Parse strictly allowed CLI options (--config=..., --expect-db=...).
 */
$configPath = DEFAULT_PROD_CONFIG;
$expectDb = null;

foreach (array_slice($argv, 1) as $arg) {
    if (str_starts_with($arg, '--config=')) {
        $configPath = substr($arg, 9);
    } elseif (str_starts_with($arg, '--expect-db=')) {
        $expectDb = trim(substr($arg, 12));
    } elseif ($arg === '--help' || $arg === '-h') {
        fwrite(STDOUT, "Usage: /opt/plesk/php/8.4/bin/php reset_super_admin_password.php [--config=/path/to/private/config.php] [--expect-db=DB_NAME]\n");
        exit(0);
    } else {
        fwrite(STDERR, "Error: Unsupported argument provided. Passwords must NEVER be passed as CLI arguments.\n");
        exit(1);
    }
}

// Require interactive terminal so passwords are not piped from shell commands/history.
if (function_exists('stream_isatty') && !stream_isatty(STDIN)) {
    fwrite(STDERR, "Error: This script requires an interactive SSH/terminal session.\n");
    exit(1);
}

// Resolve and enforce config resides strictly outside httpdocs/ and is not staging.
$resolvedConfig = realpath($configPath);
if ($resolvedConfig === false || !is_file($resolvedConfig) || !is_readable($resolvedConfig)) {
    fwrite(STDERR, "Error: Readable production config file not found at the specified path.\n");
    exit(1);
}
$normalizedPath = str_replace('\\', '/', $resolvedConfig);
if (preg_match('#/httpdocs(?:/|$)#i', $normalizedPath) === 1) {
    fwrite(STDERR, "Error: Refusing to load configuration from inside httpdocs/.\n");
    exit(1);
}
if (str_contains(strtolower($normalizedPath), 'staging')) {
    fwrite(STDERR, "Error: Refusing to run against a staging configuration path.\n");
    exit(1);
}

$config = require $resolvedConfig;
if (!is_array($config) || !isset($config['database']) || !is_array($config['database'])) {
    fwrite(STDERR, "Error: Production config did not return a valid configuration array.\n");
    exit(1);
}

$appEnv = strtolower((string) ($config['app']['env'] ?? ''));
if ($appEnv !== 'production') {
    fwrite(STDERR, "Error: Loaded configuration is not marked as production (app.env !== 'production'). Aborting.\n");
    exit(1);
}

$db = $config['database'];
foreach (['host', 'name', 'user', 'pass'] as $reqKey) {
    if (!isset($db[$reqKey]) || !is_string($db[$reqKey]) || $db[$reqKey] === '') {
        fwrite(STDERR, "Error: Missing required database configuration value ({$reqKey}).\n");
        exit(1);
    }
}
$minLen = max(10, (int) ($config['auth']['min_password_length'] ?? 10));

$dsn = sprintf(
    'mysql:host=%s;port=%d;dbname=%s;charset=%s',
    $db['host'],
    (int) ($db['port'] ?? 3306),
    $db['name'],
    $db['charset'] ?? 'utf8mb4'
);

try {
    $pdo = new PDO($dsn, $db['user'], $db['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::MYSQL_ATTR_INIT_COMMAND => "SET time_zone = '+00:00'",
    ]);
} catch (Throwable) {
    fwrite(STDERR, "Error: Could not connect to the production database. Verify private/config.php.\n");
    exit(1);
} finally {
    // Drop credential references from memory immediately after connecting.
    unset($db, $dsn, $config);
}

$activeDb = (string) $pdo->query('SELECT DATABASE()')->fetchColumn();
if ($activeDb === '') {
    fwrite(STDERR, "Error: No active production database selected.\n");
    exit(1);
}
if ($expectDb !== null && $expectDb !== '' && $activeDb !== $expectDb) {
    fwrite(STDERR, "Error: Connected database does not match --expect-db. Aborting.\n");
    exit(1);
}

// Look up the exact existing target user (must resolve to a single row).
$userStmt = $pdo->prepare(
    'SELECT id, email, is_active FROM users WHERE LOWER(TRIM(email)) = :email LIMIT 2'
);
$userStmt->execute(['email' => TARGET_EMAIL]);
$matches = $userStmt->fetchAll();

if (count($matches) === 0) {
    fwrite(STDERR, "Error: No existing user found matching the target email. No account was created.\n");
    exit(1);
}
if (count($matches) > 1) {
    fwrite(STDERR, "Error: Multiple users matched the target email. Aborting safely.\n");
    exit(1);
}

$user = $matches[0];
$userId = (int) $user['id'];
$storedEmail = (string) $user['email'];
$isActive = (bool) $user['is_active'];

// Verify existing roles without modifying them.
$roleStmt = $pdo->prepare(
    'SELECT r.slug FROM roles r INNER JOIN user_roles ur ON ur.role_id = r.id WHERE ur.user_id = :uid ORDER BY r.slug'
);
$roleStmt->execute(['uid' => $userId]);
$roles = array_map(static fn (array $r): string => (string) $r['slug'], $roleStmt->fetchAll());

if (!in_array('super_admin', $roles, true)) {
    fwrite(STDERR, "Error: Target user does not hold the super_admin role. Aborting without changes.\n");
    exit(1);
}

fwrite(STDOUT, "=== GO CAB UK — One-Time Production Super Admin Password Reset ===\n");
fwrite(STDOUT, "Database:     {$activeDb}\n");
fwrite(STDOUT, "User ID:      {$userId}\n");
fwrite(STDOUT, "Email:        {$storedEmail}\n");
fwrite(STDOUT, "Active:       " . ($isActive ? 'yes' : 'no (status will NOT be changed)') . "\n");
fwrite(STDOUT, "Roles kept:   " . implode(', ', $roles) . "\n");
fwrite(STDOUT, "Note: Existing password_hash will be replaced, active sessions revoked,\n");
fwrite(STDOUT, "      and unused reset tokens invalidated. No roles or other data change.\n\n");

fwrite(STDOUT, "Type RESET to continue: ");
$confirmWord = trim((string) fgets(STDIN));
if ($confirmWord !== 'RESET') {
    fwrite(STDOUT, "Aborted. No changes were made.\n");
    exit(0);
}

$password = readHiddenLine("New password (min {$minLen} chars): ");
$confirmPassword = readHiddenLine("Confirm new password: ");

if (!hash_equals($password, $confirmPassword)) {
    unset($password, $confirmPassword);
    fwrite(STDERR, "Error: Passwords do not match. No changes were made.\n");
    exit(1);
}

$charLen = mb_strlen($password, 'UTF-8');
if ($charLen < $minLen) {
    unset($password, $confirmPassword);
    fwrite(STDERR, "Error: Password must be at least {$minLen} characters.\n");
    exit(1);
}
if ($charLen > 128) {
    unset($password, $confirmPassword);
    fwrite(STDERR, "Error: Password must be 128 characters or fewer.\n");
    exit(1);
}
if (PASSWORD_DEFAULT === PASSWORD_BCRYPT && strlen($password) > 72) {
    unset($password, $confirmPassword);
    fwrite(STDERR, "Error: Password must be 72 bytes or fewer (some symbols/emoji count as multiple bytes).\n");
    exit(1);
}

$newHash = password_hash($password, PASSWORD_DEFAULT);
unset($password, $confirmPassword);

if (!is_string($newHash) || $newHash === '') {
    fwrite(STDERR, "Error: Failed to compute password hash.\n");
    exit(1);
}

$nowUtc = gmdate('Y-m-d H:i:s');
$sessionsRevoked = 0;
$tokensInvalidated = 0;

$pdo->beginTransaction();
try {
    $updateUser = $pdo->prepare(
        'UPDATE users SET password_hash = :hash WHERE id = :id LIMIT 1'
    );
    $updateUser->execute([
        'hash' => $newHash,
        'id' => $userId,
    ]);
    unset($newHash);

    if ($updateUser->rowCount() !== 1) {
        throw new RuntimeException('Unexpected row count while updating password.');
    }

    $revokeSessions = $pdo->prepare(
        'UPDATE user_sessions SET revoked_at = :now WHERE user_id = :uid AND revoked_at IS NULL'
    );
    $revokeSessions->execute([
        'now' => $nowUtc,
        'uid' => $userId,
    ]);
    $sessionsRevoked = $revokeSessions->rowCount();

    $invalidateResets = $pdo->prepare(
        'UPDATE password_resets SET used_at = :now WHERE user_id = :uid AND used_at IS NULL'
    );
    $invalidateResets->execute([
        'now' => $nowUtc,
        'uid' => $userId,
    ]);
    $tokensInvalidated = $invalidateResets->rowCount();

    $audit = $pdo->prepare(
        'INSERT INTO audit_logs (user_id, action, entity_type, entity_id, after_json)
         VALUES (:uid, :action, :etype, :eid, :after)'
    );
    $audit->execute([
        'uid' => $userId,
        'action' => 'auth.super_admin_cli_password_reset',
        'etype' => 'user',
        'eid' => (string) $userId,
        'after' => json_encode([
            'email' => $storedEmail,
            'roles_preserved' => $roles,
            'sessions_revoked' => $sessionsRevoked,
            'reset_tokens_invalidated' => $tokensInvalidated,
            'source' => 'cli_one_time_reset',
        ], JSON_THROW_ON_ERROR),
    ]);

    $pdo->commit();
} catch (Throwable) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    unset($newHash);
    fwrite(STDERR, "Error: Password reset transaction failed and was rolled back. No changes were saved.\n");
    exit(1);
}

fwrite(STDOUT, "\nSuccess: Password updated for user ID {$userId} ({$storedEmail}).\n");
fwrite(STDOUT, "Roles preserved:          " . implode(', ', $roles) . "\n");
fwrite(STDOUT, "Active sessions revoked:  {$sessionsRevoked}\n");
fwrite(STDOUT, "Reset tokens invalidated: {$tokensInvalidated}\n");

// Immediately self-delete the temporary script after successful commit.
$selfPath = __FILE__;
if (@unlink($selfPath)) {
    fwrite(STDOUT, "Cleanup: Temporary script deleted automatically.\n");
} else {
    fwrite(STDERR, "Warning: Could not auto-delete script. Delete it immediately:\n");
    fwrite(STDERR, "  rm -f " . escapeshellarg($selfPath) . "\n");
}
