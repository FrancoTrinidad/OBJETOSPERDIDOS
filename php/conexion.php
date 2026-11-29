<?php
declare(strict_types=1);

function conectarBaseDeDatos(): PDO
{
    return new PDO(
        'pgsql:host=127.0.0.1;port=5432;dbname=objetos_perdidos',
        getenv('PGUSER') ?: 'postgres',
        null,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
}
