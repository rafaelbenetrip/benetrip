-- ============================================================
-- BENETRIP BUSCA AO VIVO - contagem diária para o limite de uso
-- Execute este SQL no painel: Supabase → SQL Editor → New Query
--
-- Usada por api/_lib/limite-ao-vivo.js (páginas /destinos-baratos e
-- /escapadas). Uma linha por busca em tempo real. O IP não é gravado: só um
-- hash com sal, suficiente para contar buscas por visitante no dia.
-- ============================================================

CREATE TABLE IF NOT EXISTS busca_ao_vivo_uso (
    id BIGSERIAL PRIMARY KEY,
    dia DATE NOT NULL,                 -- dia no horário de Brasília
    pagina VARCHAR(30) NOT NULL,       -- 'destinos-baratos' | 'escapadas'
    ip_hash VARCHAR(64) NOT NULL,
    origem VARCHAR(20),                -- código pesquisado (UDI, RAO...)
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_busca_ao_vivo_dia_pagina ON busca_ao_vivo_uso (dia, pagina);
CREATE INDEX IF NOT EXISTS idx_busca_ao_vivo_dia_pagina_ip ON busca_ao_vivo_uso (dia, pagina, ip_hash);

-- RLS ligado e sem política: só a service role (servidor) lê e escreve
ALTER TABLE busca_ao_vivo_uso ENABLE ROW LEVEL SECURITY;

-- Opcional, para não acumular: apagar o que tiver mais de 90 dias
-- DELETE FROM busca_ao_vivo_uso WHERE dia < CURRENT_DATE - 90;
