-- Compara filas completas, incluidos ubicación y bytes de la foto.
SELECT id, md5(to_jsonb(r)::text) AS huella
FROM public.reportes AS r ORDER BY id;
