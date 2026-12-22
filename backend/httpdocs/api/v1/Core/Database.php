<?php

declare(strict_types=1);

namespace GoCab\Core;

use PDO;

/**
 * Shared PDO MySQL connection using native prepared statements only.
 */
final class Database
{
    private static ?PDO $instance = null;

    public static function connect(Config $config): PDO
    {
        if (self::$instance !== null) {
            return self::$instance;
        }

        $host = (string) $config->get('database.host', '127.0.0.1');
        $port = (int) $config->get('database.port', 3306);
        $name = (string) $config->get('database.name', '');
        $user = (string) $config->get('database.user', '');
        $pass = (string) $config->get('database.pass', '');
        $charset = (string) $config->get('database.charset', 'utf8mb4');

        $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=%s', $host, $port, $name, $charset);

        self::$instance = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET time_zone = '+00:00'",
        ]);

        return self::$instance;
    }
}
