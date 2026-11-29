INSERT INTO usuarios (correo, clave_hash) VALUES (?, ?)
ON CONFLICT (correo) DO NOTHING RETURNING id;
