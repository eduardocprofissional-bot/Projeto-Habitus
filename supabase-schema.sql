-- ════════════════════════════════════════════════════════
--  HABITUS — Schema Supabase
--  Cole este arquivo inteiro no SQL Editor do Supabase
--  Project > SQL Editor > New query > Run
-- ════════════════════════════════════════════════════════

-- ── Tabela existente (já deve existir) ────────────────────
-- Verifica se monthly_data existe antes de criar
CREATE TABLE IF NOT EXISTS monthly_data (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  year       INTEGER NOT NULL,
  month      INTEGER NOT NULL,
  income     DECIMAL(12, 2),
  data       JSONB,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, year, month)
);

ALTER TABLE monthly_data ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "own monthly_data" ON monthly_data;
CREATE POLICY "own monthly_data" ON monthly_data
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ── Transações mensais ────────────────────────────────────
CREATE TABLE IF NOT EXISTS transacoes (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  year                INTEGER NOT NULL,
  month               INTEGER NOT NULL,
  date                DATE,
  name                TEXT NOT NULL,
  value               DECIMAL(12, 2) NOT NULL,
  category            TEXT,          -- nec_basica | investimento | educacao | diversao | generosidade | conforto | metas | reserva
  account             TEXT,          -- id da conta bancária
  payment_method      TEXT,          -- cartao | pix | dinheiro
  installment_current INTEGER,
  installment_total   INTEGER,
  status              TEXT DEFAULT 'pago',  -- pago | pendente
  notes               TEXT,
  created_at          TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS transacoes_user_year_month ON transacoes (user_id, year, month);

ALTER TABLE transacoes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "own transacoes" ON transacoes;
CREATE POLICY "own transacoes" ON transacoes
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ── Patrimônio Líquido ────────────────────────────────────
-- Armazena snapshots mensais (investido / guardado / bens)
CREATE TABLE IF NOT EXISTS patrimonio (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  year       INTEGER NOT NULL,
  month      INTEGER NOT NULL,
  data       JSONB NOT NULL DEFAULT '{}',  -- { investido:[{name,value}], guardado:[...], bens:[...] }
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, year, month)
);

ALTER TABLE patrimonio ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "own patrimonio" ON patrimonio;
CREATE POLICY "own patrimonio" ON patrimonio
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_patrimonio_updated_at ON patrimonio;
CREATE TRIGGER trg_patrimonio_updated_at
  BEFORE UPDATE ON patrimonio
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── Contas Bancárias ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS contas_bancarias (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bank       TEXT NOT NULL,    -- SC | C6 | NU | IN | XP | BTG | BD | BY | Outro
  name       TEXT NOT NULL,    -- nome da conta (ex: Nec. Básica)
  category   TEXT,             -- categoria do orçamento vinculada
  color      TEXT DEFAULT '#8B1A1A',
  balance    DECIMAL(12, 2) DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS contas_bancarias_user ON contas_bancarias (user_id);

ALTER TABLE contas_bancarias ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "own contas_bancarias" ON contas_bancarias;
CREATE POLICY "own contas_bancarias" ON contas_bancarias
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP TRIGGER IF EXISTS trg_contas_updated_at ON contas_bancarias;
CREATE TRIGGER trg_contas_updated_at
  BEFORE UPDATE ON contas_bancarias
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── Previsão de Custos Anuais ─────────────────────────────
CREATE TABLE IF NOT EXISTS custos_anuais (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  year       INTEGER NOT NULL,
  data       JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, year)
);

ALTER TABLE custos_anuais ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "own custos_anuais" ON custos_anuais;
CREATE POLICY "own custos_anuais" ON custos_anuais
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP TRIGGER IF EXISTS trg_custos_updated_at ON custos_anuais;
CREATE TRIGGER trg_custos_updated_at
  BEFORE UPDATE ON custos_anuais
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ════════════════════════════════════════════════════════
--  ENTRADAS PLANEJADAS — distribuição anual de renda
-- ════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS entradas_planejadas (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  year       INTEGER NOT NULL,
  data       JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, year)
);

ALTER TABLE entradas_planejadas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "own entradas_planejadas" ON entradas_planejadas;
CREATE POLICY "own entradas_planejadas" ON entradas_planejadas
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP TRIGGER IF EXISTS trg_entradas_updated_at ON entradas_planejadas;
CREATE TRIGGER trg_entradas_updated_at
  BEFORE UPDATE ON entradas_planejadas
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ════════════════════════════════════════════════════════
--  VERIFICAÇÃO — execute após rodar o schema acima
-- ════════════════════════════════════════════════════════
-- SELECT table_name FROM information_schema.tables
-- WHERE table_schema = 'public'
-- ORDER BY table_name;
-- Esperado: custos_anuais, entradas_planejadas, monthly_data, patrimonio
