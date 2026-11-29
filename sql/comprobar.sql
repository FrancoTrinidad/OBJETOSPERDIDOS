SELECT current_database(), PostGIS_Version(), count(*) AS reportes,
       count(foto) AS fotos
FROM public.reportes;
