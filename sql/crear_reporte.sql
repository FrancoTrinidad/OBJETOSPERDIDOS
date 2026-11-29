INSERT INTO reportes(tipo,nombre,lugar,fecha,descripcion,ubicacion,foto,mime,telefono,autor_id) VALUES (?,?,?,?,?,ST_SetSRID(ST_MakePoint(?,?),4326),decode(?,'base64'),?,?,?) RETURNING id;
