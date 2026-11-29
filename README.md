# Objetos perdidos

Desde la terminal de VS Code, en la carpeta OBJETOSPERDIDOS, inicia el servidor PHP:

```bash
php -d upload_max_filesize=5M -d post_max_size=7M -S 127.0.0.1:8087
```

Abre http://127.0.0.1:8087/ y usa Ctrl+C en esa terminal para detener el servidor. El archivo de entrada es index.html. PHP procesa las consultas y la carga de fotos. Live Server sólo sirve la parte estática.

El tablero usa objetos_perdidos en el PostgreSQL instalado en 127.0.0.1, puerto 5432. El usuario predeterminado es postgres. Puedes elegir otro con PGUSER y configurar la contraseña en ~/.pgpass.

Para entrar a la base:

```bash
psql -h 127.0.0.1 -p 5432 -U postgres -d objetos_perdidos
```

Escribe `\q` dentro de psql para cerrar esa sesión.

Los estilos están en css/, el cliente en js/, la API en php/, las sentencias SQL en sql/ y Leaflet en vendor/. La base ya está preparada. Para una instalación nueva, ejecuta sql/crear_base.sql en postgres y sql/esquema.sql en objetos_perdidos.

## Acceso y autoría
El registro usa una matrícula numérica seguida de @uagro.mx y una contraseña elegida para este tablero. Las cuentas son propias del proyecto. El registro comprueba el formato del correo. PHP guarda el hash de la contraseña y utiliza una sesión para identificar al autor de cada publicación.

Las cuentas registradas pueden consultar los reportes. En el detalle de una publicación propia aparece **Eliminar mi publicación**. Los reportes anteriores a la migración conservan un autor nulo. La migración de una base existente está en `sql/agregar_usuarios.sql`.

## Historial de entregas

Desde el detalle de su propio reporte, el autor puede confirmar la entrega. El reporte aparece en Historial de entregas y conserva un marcador verde en el mapa durante una hora desde la entrega. PostgreSQL guarda la fecha en la misma fila mediante la columna entregado_en. La migración para bases existentes está en sql/agregar_entrega.sql.
