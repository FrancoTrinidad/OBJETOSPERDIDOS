-- NULL identifica los reportes activos, incluso los anteriores a esta migración.
ALTER TABLE public.reportes ADD COLUMN IF NOT EXISTS entregado_en timestamptz;
