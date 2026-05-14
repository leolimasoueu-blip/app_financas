-- =============================================
-- FinancasPessoais - Schema do Supabase
-- Execute este SQL no SQL Editor do Supabase
-- =============================================

-- Tabela de transações
CREATE TABLE IF NOT EXISTS transactions (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type        TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  amount      NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  category    TEXT NOT NULL,
  description TEXT,
  date        DATE NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS transactions_user_id_idx ON transactions (user_id);
CREATE INDEX IF NOT EXISTS transactions_date_idx ON transactions (date DESC);
CREATE INDEX IF NOT EXISTS transactions_type_idx ON transactions (type);

-- Habilitar Row Level Security
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Políticas RLS — cada usuário vê apenas seus próprios dados
CREATE POLICY "select_own_transactions" ON transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "insert_own_transactions" ON transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "update_own_transactions" ON transactions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "delete_own_transactions" ON transactions
  FOR DELETE USING (auth.uid() = user_id);
