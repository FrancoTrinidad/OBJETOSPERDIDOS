CREATE EXTENSION IF NOT EXISTS postgis;
CREATE TABLE IF NOT EXISTS reportes (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 tipo text NOT NULL CHECK (tipo IN ('Perdido','Encontrado')),
 nombre varchar(90) NOT NULL,
 lugar varchar(100) NOT NULL,
 fecha date NOT NULL,
 descripcion varchar(1200) NOT NULL,
 ubicacion geometry(Point,4326) NOT NULL,
 foto bytea,
 mime text,
 telefono varchar(24),
 creado timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS reportes_ubicacion_idx ON reportes USING gist(ubicacion);
\ir agregar_usuarios.sql
\ir agregar_entrega.sql
