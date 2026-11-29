SELECT mime, encode(foto,'base64') AS imagen FROM reportes WHERE id=? AND foto IS NOT NULL;
