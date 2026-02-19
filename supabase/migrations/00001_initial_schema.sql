-- =============================================================================
-- 00001_initial_schema.sql
-- Audit App - Full Database Schema
-- All tables prefixed with audit_
-- =============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- 1. audit_employees
-- =============================================================================
CREATE TABLE audit_employees (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_id    UUID,
  name       TEXT NOT NULL,
  dept       TEXT NOT NULL,
  position   TEXT NOT NULL,
  role       TEXT NOT NULL CHECK (role IN ('employee', 'approver', 'auditor', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  audit_employees         IS '임직원 마스터';
COMMENT ON COLUMN audit_employees.auth_id IS 'Supabase Auth uid (nullable until login)';
COMMENT ON COLUMN audit_employees.role    IS 'employee | approver | auditor | admin';

CREATE INDEX idx_employees_auth_id ON audit_employees (auth_id) WHERE auth_id IS NOT NULL;
CREATE INDEX idx_employees_dept    ON audit_employees (dept);
CREATE INDEX idx_employees_role    ON audit_employees (role);

-- =============================================================================
-- 2. audit_merchants
-- =============================================================================
CREATE TABLE audit_merchants (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  biz_reg_no      TEXT NOT NULL UNIQUE,
  name            TEXT NOT NULL,
  owner_name      TEXT NOT NULL,
  address         TEXT NOT NULL,
  mcc_code        TEXT NOT NULL,
  biz_status      TEXT NOT NULL CHECK (biz_status IN ('normal', 'closed', 'suspicious')),
  last_checked_at TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  audit_merchants            IS '가맹점 마스터';
COMMENT ON COLUMN audit_merchants.biz_reg_no IS '사업자등록번호';
COMMENT ON COLUMN audit_merchants.mcc_code   IS 'MCC (Merchant Category Code)';
COMMENT ON COLUMN audit_merchants.biz_status IS 'normal | closed | suspicious';

CREATE INDEX idx_merchants_biz_reg_no  ON audit_merchants (biz_reg_no);
CREATE INDEX idx_merchants_mcc_code    ON audit_merchants (mcc_code);
CREATE INDEX idx_merchants_biz_status  ON audit_merchants (biz_status);

-- =============================================================================
-- 3. audit_transactions
-- =============================================================================
CREATE TABLE audit_transactions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_approval_no TEXT NOT NULL,
  datetime         TIMESTAMPTZ NOT NULL,
  user_id          UUID NOT NULL REFERENCES audit_employees (id),
  approver_id      UUID REFERENCES audit_employees (id),
  merchant_id      UUID NOT NULL REFERENCES audit_merchants (id),
  amount           INTEGER NOT NULL,
  purpose          TEXT NOT NULL,
  mcc_code         TEXT NOT NULL,
  risk_score       SMALLINT NOT NULL CHECK (risk_score BETWEEN 1 AND 5),
  status           TEXT NOT NULL CHECK (status IN ('pending', 'pass', 'hold', 'reject', 'audit')),
  receipt_url      TEXT,
  receipt_hash     TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  audit_transactions              IS '법인카드 사용내역';
COMMENT ON COLUMN audit_transactions.amount       IS '결제 금액 (원)';
COMMENT ON COLUMN audit_transactions.risk_score   IS '위험 점수 1(정상)~5(심각)';
COMMENT ON COLUMN audit_transactions.status       IS 'pending | pass | hold | reject | audit';
COMMENT ON COLUMN audit_transactions.receipt_hash IS 'SHA-256 of receipt image for duplicate detection';

CREATE INDEX idx_transactions_user_id      ON audit_transactions (user_id);
CREATE INDEX idx_transactions_approver_id  ON audit_transactions (approver_id);
CREATE INDEX idx_transactions_merchant_id  ON audit_transactions (merchant_id);
CREATE INDEX idx_transactions_datetime     ON audit_transactions (datetime);
CREATE INDEX idx_transactions_status       ON audit_transactions (status);
CREATE INDEX idx_transactions_risk_score   ON audit_transactions (risk_score);
CREATE INDEX idx_transactions_receipt_hash ON audit_transactions (receipt_hash) WHERE receipt_hash IS NOT NULL;
CREATE INDEX idx_transactions_card_appr    ON audit_transactions (card_approval_no);
CREATE INDEX idx_transactions_created_at   ON audit_transactions (created_at);

-- =============================================================================
-- 4. audit_detection_results
-- =============================================================================
CREATE TABLE audit_detection_results (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES audit_transactions (id) ON DELETE CASCADE,
  rule_id        TEXT NOT NULL,
  rule_name      TEXT NOT NULL,
  score_delta    SMALLINT NOT NULL,
  detail         JSONB NOT NULL DEFAULT '{}',
  detected_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE audit_detection_results IS '이상탐지 결과 (룰별)';

CREATE INDEX idx_detection_transaction_id ON audit_detection_results (transaction_id);
CREATE INDEX idx_detection_rule_id        ON audit_detection_results (rule_id);
CREATE INDEX idx_detection_detected_at    ON audit_detection_results (detected_at);

-- =============================================================================
-- 5. audit_cross_check_results
-- =============================================================================
CREATE TABLE audit_cross_check_results (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES audit_transactions (id) ON DELETE CASCADE,
  check_type     TEXT NOT NULL CHECK (check_type IN ('card_match', 'biz_reg', 'ocr_match', 'hash_dup')),
  status         TEXT NOT NULL CHECK (status IN ('match', 'mismatch', 'error', 'pending')),
  detail         JSONB NOT NULL DEFAULT '{}',
  checked_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE audit_cross_check_results IS '교차검증 결과';

CREATE INDEX idx_crosscheck_transaction_id ON audit_cross_check_results (transaction_id);
CREATE INDEX idx_crosscheck_check_type     ON audit_cross_check_results (check_type);
CREATE INDEX idx_crosscheck_status         ON audit_cross_check_results (status);

-- =============================================================================
-- 6. audit_actions
-- =============================================================================
CREATE TABLE audit_actions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES audit_transactions (id),
  actor_id       UUID NOT NULL REFERENCES audit_employees (id),
  action         TEXT NOT NULL CHECK (action IN ('approve', 'reject', 'refer_audit', 'request_explanation')),
  comment        TEXT,
  acted_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE audit_actions IS '승인/반려/감사회부 등 처리 이력';

CREATE INDEX idx_actions_transaction_id ON audit_actions (transaction_id);
CREATE INDEX idx_actions_actor_id       ON audit_actions (actor_id);
CREATE INDEX idx_actions_action         ON audit_actions (action);
CREATE INDEX idx_actions_acted_at       ON audit_actions (acted_at);

-- =============================================================================
-- 7. audit_rules
-- =============================================================================
CREATE TABLE audit_rules (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT NOT NULL,
  category    TEXT NOT NULL,
  score_delta SMALLINT NOT NULL,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  config      JSONB NOT NULL DEFAULT '{}',
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  audit_rules             IS '이상탐지 룰 정의';
COMMENT ON COLUMN audit_rules.id          IS 'R01, R02, ... 형식';
COMMENT ON COLUMN audit_rules.score_delta IS '해당 룰 적용 시 가산 점수';

-- =============================================================================
-- Row Level Security (RLS)
-- =============================================================================

ALTER TABLE audit_employees         ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_merchants         ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_transactions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_detection_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_cross_check_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_actions           ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_rules             ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Helper function: get current user role from audit_employees via auth.uid()
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION audit_get_current_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT role FROM audit_employees WHERE auth_id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION audit_get_current_employee_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT id FROM audit_employees WHERE auth_id = auth.uid() LIMIT 1;
$$;

-- ---------------------------------------------------------------------------
-- audit_employees policies
-- ---------------------------------------------------------------------------
-- Everyone can read employee list (names, departments)
CREATE POLICY employees_select_all ON audit_employees
  FOR SELECT USING (true);

-- Only admins can insert/update employees
CREATE POLICY employees_insert_admin ON audit_employees
  FOR INSERT WITH CHECK (audit_get_current_role() = 'admin');

CREATE POLICY employees_update_admin ON audit_employees
  FOR UPDATE USING (audit_get_current_role() = 'admin');

-- ---------------------------------------------------------------------------
-- audit_merchants policies
-- ---------------------------------------------------------------------------
-- Everyone can read merchants
CREATE POLICY merchants_select_all ON audit_merchants
  FOR SELECT USING (true);

-- Auditors and admins can modify merchants
CREATE POLICY merchants_insert ON audit_merchants
  FOR INSERT WITH CHECK (audit_get_current_role() IN ('auditor', 'admin'));

CREATE POLICY merchants_update ON audit_merchants
  FOR UPDATE USING (audit_get_current_role() IN ('auditor', 'admin'));

-- ---------------------------------------------------------------------------
-- audit_transactions policies
-- ---------------------------------------------------------------------------
-- Employees see own transactions; approvers see their team's; auditors/admins see all
CREATE POLICY transactions_select ON audit_transactions
  FOR SELECT USING (
    audit_get_current_role() IN ('auditor', 'admin')
    OR user_id = audit_get_current_employee_id()
    OR approver_id = audit_get_current_employee_id()
  );

-- Employees can insert their own transactions
CREATE POLICY transactions_insert ON audit_transactions
  FOR INSERT WITH CHECK (
    user_id = audit_get_current_employee_id()
    OR audit_get_current_role() IN ('admin')
  );

-- Approvers can update transactions assigned to them; auditors/admins can update any
CREATE POLICY transactions_update ON audit_transactions
  FOR UPDATE USING (
    audit_get_current_role() IN ('auditor', 'admin')
    OR approver_id = audit_get_current_employee_id()
  );

-- ---------------------------------------------------------------------------
-- audit_detection_results policies
-- ---------------------------------------------------------------------------
-- Approvers, auditors, admins can see detection results; employees see own
CREATE POLICY detection_select ON audit_detection_results
  FOR SELECT USING (
    audit_get_current_role() IN ('approver', 'auditor', 'admin')
    OR transaction_id IN (
      SELECT id FROM audit_transactions WHERE user_id = audit_get_current_employee_id()
    )
  );

-- System (admin) inserts detection results
CREATE POLICY detection_insert ON audit_detection_results
  FOR INSERT WITH CHECK (audit_get_current_role() IN ('auditor', 'admin'));

-- ---------------------------------------------------------------------------
-- audit_cross_check_results policies
-- ---------------------------------------------------------------------------
CREATE POLICY crosscheck_select ON audit_cross_check_results
  FOR SELECT USING (
    audit_get_current_role() IN ('approver', 'auditor', 'admin')
    OR transaction_id IN (
      SELECT id FROM audit_transactions WHERE user_id = audit_get_current_employee_id()
    )
  );

CREATE POLICY crosscheck_insert ON audit_cross_check_results
  FOR INSERT WITH CHECK (audit_get_current_role() IN ('auditor', 'admin'));

-- ---------------------------------------------------------------------------
-- audit_actions policies
-- ---------------------------------------------------------------------------
-- Visible to relevant parties
CREATE POLICY actions_select ON audit_actions
  FOR SELECT USING (
    audit_get_current_role() IN ('auditor', 'admin')
    OR actor_id = audit_get_current_employee_id()
    OR transaction_id IN (
      SELECT id FROM audit_transactions
      WHERE user_id = audit_get_current_employee_id()
         OR approver_id = audit_get_current_employee_id()
    )
  );

-- Approvers and auditors can insert actions
CREATE POLICY actions_insert ON audit_actions
  FOR INSERT WITH CHECK (
    audit_get_current_role() IN ('approver', 'auditor', 'admin')
    AND actor_id = audit_get_current_employee_id()
  );

-- ---------------------------------------------------------------------------
-- audit_rules policies
-- ---------------------------------------------------------------------------
-- Everyone can read rules
CREATE POLICY rules_select_all ON audit_rules
  FOR SELECT USING (true);

-- Only auditors/admins can modify rules
CREATE POLICY rules_insert ON audit_rules
  FOR INSERT WITH CHECK (audit_get_current_role() IN ('auditor', 'admin'));

CREATE POLICY rules_update ON audit_rules
  FOR UPDATE USING (audit_get_current_role() IN ('auditor', 'admin'));

-- =============================================================================
-- Updated-at trigger for audit_transactions
-- =============================================================================
CREATE OR REPLACE FUNCTION audit_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_transactions_updated_at
  BEFORE UPDATE ON audit_transactions
  FOR EACH ROW EXECUTE FUNCTION audit_set_updated_at();

CREATE TRIGGER trg_rules_updated_at
  BEFORE UPDATE ON audit_rules
  FOR EACH ROW EXECUTE FUNCTION audit_set_updated_at();
