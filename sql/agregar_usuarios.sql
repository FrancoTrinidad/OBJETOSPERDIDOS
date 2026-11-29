CREATE TABLE IF NOT EXISTS usuarios (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    correo varchar(254) UNIQUE NOT NULL,
    clave_hash text NOT NULL
);
ALTER TABLE reportes ADD COLUMN IF NOT EXISTS autor_id bigint REFERENCES usuarios(id);
