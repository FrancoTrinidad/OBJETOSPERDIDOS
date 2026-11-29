<?php
declare(strict_types=1);
require_once __DIR__ . '/sesion.php';
require_once __DIR__ . '/conexion.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode(['correo' => $_SESSION['correo'] ?? null]);
    exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail(405, 'Método no permitido.');
$accion = $_POST['accion'] ?? '';
if ($accion === 'salir') {
    $_SESSION = [];
    session_destroy();
    setcookie(session_name(), '', ['expires' => 1, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
    echo json_encode(['correo' => null]);
    exit;
}
if (!in_array($accion, ['registrar', 'entrar'], true)) fail(400, 'Acción desconocida.');
$correo = $_POST['correo'] ?? '';
$clave = $_POST['clave'] ?? '';
$correo = is_string($correo) ? strtolower(trim($correo)) : '';
if (strlen($correo) > 254 || !preg_match('/^[0-9]+@uagro\.mx$/D', $correo)) {
    fail(422, 'Usa tu matrícula numérica seguida de @uagro.mx.');
}
if (!is_string($clave) || $clave === '' || strlen($clave) > 72 || str_contains($clave, "\0")) {
    fail(422, 'Escribe una contraseña de hasta 72 bytes.');
}
try {
    $db = conectarBaseDeDatos();
    if ($accion === 'registrar') {
        $q = $db->prepare(file_get_contents(__DIR__ . '/../sql/registrar_usuario.sql'));
        $q->execute([$correo, password_hash($clave, PASSWORD_DEFAULT)]);
        $id = $q->fetchColumn();
        if (!$id) fail(409, 'Este correo ya está registrado. Inicia sesión.');
    } else {
        $q = $db->prepare(file_get_contents(__DIR__ . '/../sql/buscar_usuario.sql'));
        $q->execute([$correo]);
        $usuario = $q->fetch(PDO::FETCH_ASSOC);
        if (!$usuario || !password_verify($clave, $usuario['clave_hash'])) {
            fail(401, 'El correo o la contraseña son incorrectos.');
        }
        $id = $usuario['id'];
    }
    session_regenerate_id(true);
    $_SESSION = ['usuario_id' => $id, 'correo' => $correo];
    echo json_encode(['correo' => $correo]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    fail(503, 'No se pudo acceder a las cuentas.');
}
