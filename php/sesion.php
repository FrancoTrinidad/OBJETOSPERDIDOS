<?php
declare(strict_types=1);

session_name('objetos_sesion');
ini_set('session.use_strict_mode', '1');
session_set_cookie_params([
    'path' => '/',
    'httponly' => true,
    'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    'samesite' => 'Lax',
]);
session_start();
header('Cache-Control: no-store');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function fail(int $status, string $message): never {
    http_response_code($status);
    echo json_encode(['error' => $message]);
    exit;
}

// El navegador permite esta cabecera personalizada desde la propia aplicación.
if ($_SERVER['REQUEST_METHOD'] !== 'GET' && ($_SERVER['HTTP_X_TABLERO'] ?? '') !== '1') {
    fail(403, 'Realiza esta acción desde el tablero.');
}
