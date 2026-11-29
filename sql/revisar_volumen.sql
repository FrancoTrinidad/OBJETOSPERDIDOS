SELECT current_database() AS base,
       to_regclass('public.reportes') AS tabla,
       to_regclass('public.reportesl') AS tabla_con_ele;

SELECT count(*) AS filas, count(foto) AS fotos,
       max(octet_length(foto)) AS mayor_foto_bytes
FROM public.reportes;
