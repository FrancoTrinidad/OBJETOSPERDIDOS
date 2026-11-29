UPDATE public.reportes
SET entregado_en = COALESCE(entregado_en, CURRENT_TIMESTAMP)
WHERE id = ? AND autor_id = ?
RETURNING entregado_en;
