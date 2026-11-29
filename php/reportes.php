<?php
declare(strict_types=1);
require_once __DIR__ . '/conexion.php';
date_default_timezone_set('America/Mexico_City');
require_once __DIR__ . '/sesion.php';
$autor = $_SESSION['usuario_id'] ?? null;
if (!$autor) fail(401, 'Inicia sesión para acceder al tablero.');
session_write_close();
function field(string $name, int $max): string {
    $value = $_POST[$name] ?? '';
    if (!is_string($value) || trim($value) === '' || mb_strlen($value) > $max) {
        fail(422, 'Revisa el campo ' . $name . '.');
    }
    return trim($value);
}
try {
    $db = conectarBaseDeDatos();
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        if (isset($_GET['foto'])) {
            $id = filter_input(INPUT_GET, 'foto', FILTER_VALIDATE_INT);
            if (!$id) fail(404, 'Foto no encontrada.');
            $q = $db->prepare(file_get_contents(__DIR__ . '/../sql/consultar_foto.sql'));
            $q->execute([$id]);
            $row = $q->fetch(PDO::FETCH_ASSOC);
            if (!$row) fail(404, 'Foto no encontrada.');
            header('Content-Type: ' . $row['mime']);
            echo base64_decode($row['imagen']);
        } else {
            $q = $db->prepare(file_get_contents(__DIR__ . '/../sql/listar_reportes.sql'));
            $q->execute([$autor]);
            echo json_encode($q->fetchAll(PDO::FETCH_ASSOC), JSON_THROW_ON_ERROR);
        }
        exit;
    }
    if ($_SERVER['REQUEST_METHOD'] === 'PATCH') {
        $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
        if (!$id) fail(422, 'Selecciona un reporte válido.');
        $q = $db->prepare(file_get_contents(__DIR__ . '/../sql/entregar_reporte.sql'));
        $q->execute([$id, $autor]);
        $fechaEntrega = $q->fetchColumn();
        if (!$fechaEntrega) fail(404, 'No puedes marcar este reporte como entregado.');
        echo json_encode(['entregado_en' => $fechaEntrega]);
        exit;
    }
    if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
        if (!$id) fail(422, 'Selecciona un reporte válido.');
        $q = $db->prepare(file_get_contents(__DIR__ . '/../sql/eliminar_reporte.sql'));
        $q->execute([$id, $autor]);
        if (!$q->fetchColumn()) fail(404, 'El reporte no está disponible para eliminar.');
        echo json_encode(['eliminado' => true]);
        exit;
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail(405, 'Método no permitido.');
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 7*1024*1024) fail(413, 'La foto supera el límite de 5 MB.');
    $tipo = field('tipo', 10);
    $nombre = field('nombre', 90);
    $lugar = field('lugar', 100);
    $descripcion = field('descripcion', 1200);
    $telefono = $_POST['telefono'] ?? '';
    if (!is_string($telefono)) fail(422, 'Revisa el número de contacto.');
    $telefono = trim($telefono);
    if ($telefono !== '' && (strlen($telefono) > 24 ||
        !preg_match('/^\+?[0-9 ()-]+$/D', $telefono) ||
        !preg_match('/^[0-9]{7,15}$/D', preg_replace('/[^0-9]/', '', $telefono)))) {
        fail(422, 'Escribe un teléfono de 7 a 15 dígitos, con lada si corresponde.');
    }
    $fecha = field('fecha', 10);
    $date = DateTimeImmutable::createFromFormat('!Y-m-d', $fecha);
    if (!$date || $date->format('Y-m-d') !== $fecha || $fecha > date('Y-m-d')) fail(422, 'Revisa la fecha.');
    if (!in_array($tipo, ['Perdido','Encontrado'], true)) fail(422, 'Selecciona el tipo de reporte.');
    $lat = filter_input(INPUT_POST, 'lat', FILTER_VALIDATE_FLOAT);
    $lng = filter_input(INPUT_POST, 'lng', FILTER_VALIDATE_FLOAT);
    if (!is_float($lat) || !is_float($lng) || abs($lat)>90 || abs($lng)>180) fail(422, 'Selecciona una ubicación válida.');
    $file = $_FILES['foto'] ?? null;
    $photo = $mime = null;
    if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE) {
        if ($file['error'] !== UPLOAD_ERR_OK || $file['size'] > 5*1024*1024) fail(422, 'Sube una foto de hasta 5 MB.');
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
        $info = @getimagesize($file['tmp_name']);
        if (!$info || $info['mime'] !== $mime || !in_array($mime,['image/jpeg','image/png','image/webp'],true)) fail(422, 'La foto debe ser JPG, PNG o WebP.');
        $photo = base64_encode(file_get_contents($file['tmp_name']));
    }
    $q = $db->prepare(file_get_contents(__DIR__ . '/../sql/crear_reporte.sql'));
    $q->execute([$tipo,$nombre,$lugar,$fecha,$descripcion,$lng,$lat,$photo,$mime,$telefono === '' ? null : $telefono,$autor]);
    http_response_code(201);
    echo json_encode(['id'=>$q->fetchColumn()]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    fail(503, 'No se pudo acceder a los reportes. Comprueba la conexión con PostgreSQL.');
}
