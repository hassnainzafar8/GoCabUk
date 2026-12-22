<?php

declare(strict_types=1);

/**
 * GO CAB UK — CLI-Only First Super Admin Creator
 *
 * Usage over SSH (never place inside public httpdocs/):
 *   php create_admin.php
 *
 * Prompts securely for name, email, and password (minimum 10 characters),
 * hashes the password via PASSWORD_DEFAULT, and assigns the super_admin role.
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Forbidden: CLI execution only.\n");
}

// Matches both Plesk layout (/var/www/vhosts/gocabuk.co.uk/scripts/create_admin.php)
// and repository layout (backend/scripts/create_admin.php).
$args = array_slice($argv, 1);
$configPath = dirname(__DIR__) . '/private/config.php';
$expectDb = null;
foreach ($args as $arg) {
    if (str_starts_with($arg, '--config=')) {
        $configPath = substr($arg, 9);
    } elseif (str_starts_with($arg, '--expect-db=')) {
        $expectDb = trim(substr($arg, 12));
    }
}
if (!is_file($configPath) || !is_readable($configPath)) {
    fwrite(STDERR, "Error: Could not find readable private config at {$configPath}.\n");
    fwrite(STDERR, "Pass --config=/path/to/staging-private/config.php for staging.\n");
    exit(1);
}

$config = require $configPath;
if (!is_array($config) || !isset($config['database']) || !is_array($config['database'])) {
    fwrite(STDERR, "Error: private/config.php did not return a valid database configuration array.\n");
    exit(1);
}
$db = $config['database'];
foreach (['host', 'name', 'user', 'pass'] as $reqKey) {
    if (!isset($db[$reqKey]) || !is_string($db[$reqKey]) || $db[$reqKey] === '') {
        fwrite(STDERR, "Error: Missing required database.{$reqKey} value in private/config.php.\n");
        exit(1);
    }
}
$minLen = (int) ($config['auth']['min_password_length'] ?? 10);

$dsn = sprintf(
    'mysql:host=%s;port=%d;dbname=%s;charset=%s',
    $db['host'],
    (int) ($db['port'] ?? 3306),
    $db['name'],
    $db['charset'] ?? 'utf8mb4'
);

$pdo = new PDO($dsn, $db['user'], $db['pass'], [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
    PDO::MYSQL_ATTR_INIT_COMMAND => "SET time_zone = '+00:00'",
]);

$activeDb = (string) $pdo->query('SELECT DATABASE()')->fetchColumn();
if ($expectDb !== null && $expectDb !== '' && $activeDb !== $expectDb) {
    fwrite(STDERR, "Error: Connected database '{$activeDb}' does not match --expect-db='{$expectDb}'. Aborting.\n");
    exit(1);
}

fwrite(STDOUT, "=== GO CAB UK — Create Super Admin (DB: {$activeDb}) ===\n");
fwrite(STDOUT, "Full name: ");
$name = trim((string) fgets(STDIN));

fwrite(STDOUT, "Email address: ");
$email = strtolower(trim((string) fgets(STDIN)));

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fwrite(STDERR, "Error: Valid name and email address are required.\n");
    exit(1);
}

fwrite(STDOUT, "Password (min {$minLen} chars): ");
if (DIRECTORY_SEPARATOR === '/' && function_exists('shell_exec')) {
    @shell_exec('stty -echo');
    $password = rtrim((string) fgets(STDIN), "\r\n");
    @shell_exec('stty echo');
    fwrite(STDOUT, "\n");
} else {
    $password = rtrim((string) fgets(STDIN), "\r\n");
}

$charLen = mb_strlen($password, 'UTF-8');
if ($charLen < $minLen) {
    fwrite(STDERR, "Error: Password must be at least {$minLen} characters.\n");
    exit(1);
}
if ($charLen > 128) {
    fwrite(STDERR, "Error: Password must be 128 characters or fewer.\n");
    exit(1);
}
if (PASSWORD_DEFAULT === PASSWORD_BCRYPT && strlen($password) > 72) {
    fwrite(STDERR, "Error: Password must be 72 bytes or fewer for bcrypt hashing.\n");
    exit(1);
}

$hash = password_hash($password, PASSWORD_DEFAULT);

$pdo->beginTransaction();
try {
    $check = $pdo->prepare('SELECT id FROM users WHERE LOWER(TRIM(email)) = :email LIMIT 1');
    $check->execute(['email' => $email]);
    if ($check->fetch()) {
        throw new RuntimeException('A user with that email already exists.');
    }

    $roleStmt = $pdo->prepare('SELECT id FROM roles WHERE slug = :slug LIMIT 1');
    $roleStmt->execute(['slug' => 'super_admin']);
    $role = $roleStmt->fetch();
    if (!$role) {
        throw new RuntimeException('super_admin role missing. Run 001_initial_seed.sql first.');
    }

    $insertUser = $pdo->prepare(
        'INSERT INTO users (name, email, password_hash, is_active) VALUES (:name, :email, :hash, 1)'
    );
    $insertUser->execute([
        'name' => $name,
        'email' => $email,
        'hash' => $hash,
    ]);
    $userId = (int) $pdo->lastInsertId();

    $assignRole = $pdo->prepare(
        'INSERT INTO user_roles (user_id, role_id) VALUES (:user_id, :role_id)'
    );
    $assignRole->execute([
        'user_id' => $userId,
        'role_id' => (int) $role['id'],
    ]);

    $audit = $pdo->prepare(
        'INSERT INTO audit_logs (user_id, action, entity_type, entity_id, after_json)
         VALUES (:uid, :action, :etype, :eid, :after)'
    );
    $audit->execute([
        'uid' => $userId,
        'action' => 'admin.bootstrap_created',
        'etype' => 'user',
        'eid' => (string) $userId,
        'after' => json_encode(['email' => $email, 'role' => 'super_admin'], JSON_THROW_ON_ERROR),
    ]);

    $pdo->commit();
    fwrite(STDOUT, "Success: super_admin created (user ID {$userId}).\n");
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    fwrite(STDERR, 'Error: ' . $e->getMessage() . "\n");
    exit(1);
}
