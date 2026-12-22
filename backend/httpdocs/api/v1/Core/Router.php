<?php

declare(strict_types=1);

namespace GoCab\Core;

/**
 * Lightweight dependency-free REST router with named path parameters.
 */
final class Router
{
    /** @var list<array{method: string, pattern: string, handler: callable}> */
    private array $routes = [];

    public function add(string $method, string $pattern, callable $handler): void
    {
        $normalized = '/' . trim($pattern, '/');
        if ($normalized !== '/') {
            $normalized = rtrim($normalized, '/');
        }
        $this->routes[] = [
            'method' => strtoupper($method),
            'pattern' => $normalized,
            'handler' => $handler,
        ];
    }

    public function get(string $pattern, callable $handler): void
    {
        $this->add('GET', $pattern, $handler);
    }

    public function post(string $pattern, callable $handler): void
    {
        $this->add('POST', $pattern, $handler);
    }

    public function patch(string $pattern, callable $handler): void
    {
        $this->add('PATCH', $pattern, $handler);
    }

    public function put(string $pattern, callable $handler): void
    {
        $this->add('PUT', $pattern, $handler);
    }

    public function delete(string $pattern, callable $handler): void
    {
        $this->add('DELETE', $pattern, $handler);
    }

    public function dispatch(string $method, string $requestPath): never
    {
        $method = strtoupper($method);
        $path = '/' . trim($requestPath, '/');
        if ($path !== '/') {
            $path = rtrim($path, '/');
        }

        $methodMismatch = false;

        foreach ($this->routes as $route) {
            $regex = preg_replace('#\{([a-zA-Z_][a-zA-Z0-9_]*)\}#', '(?P<$1>[^/]+)', $route['pattern']);
            $fullRegex = '#^' . $regex . '$#';
            if (preg_match($fullRegex, $path, $matches) === 1) {
                if ($route['method'] !== $method) {
                    $methodMismatch = true;
                    continue;
                }
                /** @var array<string, string> $params */
                $params = [];
                foreach ($matches as $key => $value) {
                    if (is_string($key)) {
                        $params[$key] = $value;
                    }
                }
                ($route['handler'])($params);
                exit;
            }
        }

        if ($methodMismatch) {
            Response::error('method_not_allowed', 'HTTP method not allowed for this endpoint.', 405);
        }

        Response::error('not_found', 'API endpoint not found.', 404);
    }
}
