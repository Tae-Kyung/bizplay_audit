import type { SupabaseClient } from '@supabase/supabase-js'
import type { Transaction, Rule } from '@/lib/supabase/types'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnySupabaseClient = SupabaseClient<any>

export interface RuleResult {
  rule_id: string
  rule_name: string
  score_delta: number
  detail: string
}

type RuleCheckFn = (
  transaction: Transaction,
  rule: Rule,
  supabase: AnySupabaseClient
) => Promise<RuleResult | null>

// ---------------------------------------------------------------------------
// Rule check functions (R01 – R10)
// ---------------------------------------------------------------------------

/**
 * R01 — Split payment detection
 * Looks for transactions by the same employee at the same merchant within a
 * 30-minute window where the individual amounts fall in the 49 000 – 49 999
 * range (just under a 50 000 limit), which is a common split-payment pattern.
 */
const checkSplitPayment: RuleCheckFn = async (tx, rule, supabase) => {
  const windowMinutes = 30
  const txDate = new Date(tx.transaction_date)
  const windowStart = new Date(txDate.getTime() - windowMinutes * 60 * 1000)
  const windowEnd = new Date(txDate.getTime() + windowMinutes * 60 * 1000)

  const { data: nearby } = await supabase
    .from('audit_transactions')
    .select('*')
    .eq('employee_id', tx.employee_id)
    .eq('merchant_id', tx.merchant_id)
    .neq('id', tx.id)
    .gte('transaction_date', windowStart.toISOString())
    .lte('transaction_date', windowEnd.toISOString())

  if (!nearby || nearby.length === 0) return null

  // Check whether the amounts cluster just under the limit (49000-49999)
  const splitThresholdLow = 49_000
  const splitThresholdHigh = 49_999
  const isSuspiciousAmount =
    tx.amount >= splitThresholdLow && tx.amount <= splitThresholdHigh

  const nearbyCount = nearby.filter(
    (n) => n.amount >= splitThresholdLow && n.amount <= splitThresholdHigh
  ).length

  if (isSuspiciousAmount || nearbyCount > 0) {
    return {
      rule_id: rule.id,
      rule_name: rule.name,
      score_delta: rule.score_delta,
      detail: `동일 직원·가맹점에서 30분 이내 ${nearby.length + 1}건 결제 감지. 금액이 한도 직전 구간(49,000~49,999)에 해당합니다.`,
    }
  }

  // Even if not in the suspicious range, multiple transactions in a short
  // window are worth flagging with a lower confidence note.
  if (nearby.length >= 2) {
    return {
      rule_id: rule.id,
      rule_name: rule.name,
      score_delta: rule.score_delta,
      detail: `동일 직원·가맹점에서 30분 이내 ${nearby.length + 1}건 결제 감지.`,
    }
  }

  return null
}

/**
 * R02 — Nighttime transaction
 * Flags transactions that occur between 22:00 and 06:00.
 */
const checkNighttime: RuleCheckFn = async (tx, rule) => {
  const hour = new Date(tx.transaction_date).getHours()

  if (hour >= 22 || hour < 6) {
    return {
      rule_id: rule.id,
      rule_name: rule.name,
      score_delta: rule.score_delta,
      detail: `심야 시간대(${hour}시) 결제가 감지되었습니다.`,
    }
  }

  return null
}

/**
 * R03 — Limit exceed
 * Checks transaction amount against configurable per-category limits stored in
 * the rule's params JSON: `{ limits: { "식비": 100000, "교통": 50000, ... }, default: 200000 }`.
 */
const checkLimitExceed: RuleCheckFn = async (tx, rule) => {
  const params = (rule.params ?? {}) as {
    limits?: Record<string, number>
    default?: number
  }
  const limits = params.limits ?? {}
  const defaultLimit = params.default ?? 200_000
  const category = tx.category ?? '기타'
  const limit = limits[category] ?? defaultLimit

  if (tx.amount > limit) {
    return {
      rule_id: rule.id,
      rule_name: rule.name,
      score_delta: rule.score_delta,
      detail: `카테고리 "${category}" 한도(${limit.toLocaleString()}원) 초과: ${tx.amount.toLocaleString()}원 결제.`,
    }
  }

  return null
}

/**
 * R04 — MCC prohibited
 * Checks the transaction's mcc_code against a blocked list stored in
 * the rule's params JSON: `{ blocked: ["5813", "5912", ...] }`.
 */
const checkMccProhibited: RuleCheckFn = async (tx, rule) => {
  const params = (rule.params ?? {}) as { blocked?: string[] }
  const blocked = params.blocked ?? []

  if (blocked.includes(tx.mcc_code)) {
    return {
      rule_id: rule.id,
      rule_name: rule.name,
      score_delta: rule.score_delta,
      detail: `금지 업종 코드(MCC: ${tx.mcc_code})에 해당하는 결제입니다.`,
    }
  }

  return null
}

/**
 * R05 — Duplicate receipt
 * Checks whether the same receipt_hash already exists on another transaction.
 */
const checkDuplicateReceipt: RuleCheckFn = async (tx, rule, supabase) => {
  if (!tx.receipt_hash) return null

  const { data: duplicates } = await supabase
    .from('audit_transactions')
    .select('*')
    .eq('receipt_hash', tx.receipt_hash)
    .neq('id', tx.id)
    .limit(1)

  if (duplicates && duplicates.length > 0) {
    return {
      rule_id: rule.id,
      rule_name: rule.name,
      score_delta: rule.score_delta,
      detail: `동일한 영수증 해시가 다른 거래(${duplicates[0].id})에서 발견되었습니다.`,
    }
  }

  return null
}

/**
 * R06 — Card mismatch (placeholder)
 * Requires OCR data to compare the card number on the receipt with the
 * transaction card number. Returns null until OCR integration is available.
 */
const checkCardMismatch: RuleCheckFn = async (_tx, _rule) => {
  // Placeholder — requires OCR-extracted card number from the receipt image.
  return null
}

/**
 * R07 — Business registration check (placeholder)
 * Requires an external API call to verify the merchant's business registration
 * number. Returns null until the API integration is available.
 */
const checkBusinessRegistration: RuleCheckFn = async (_tx, _rule) => {
  // Placeholder — requires external business-registration verification API.
  return null
}

/**
 * R08 — Location anomaly (placeholder)
 * Requires GPS / location data to detect geographically impossible patterns.
 * Returns null until location data is available.
 */
const checkLocationAnomaly: RuleCheckFn = async (_tx, _rule) => {
  // Placeholder — requires GPS coordinates or location metadata.
  return null
}

/**
 * R09 — Holiday / weekend use
 * Flags transactions that occur on Saturday or Sunday.
 */
const checkHolidayUse: RuleCheckFn = async (tx, rule) => {
  const date = new Date(tx.transaction_date)
  const dayOfWeek = date.getDay() // 0 = Sunday, 6 = Saturday

  if (dayOfWeek === 0 || dayOfWeek === 6) {
    const dayName = dayOfWeek === 0 ? '일요일' : '토요일'
    return {
      rule_id: rule.id,
      rule_name: rule.name,
      score_delta: rule.score_delta,
      detail: `주말(${dayName}) 결제가 감지되었습니다.`,
    }
  }

  return null
}

/**
 * R10 — Requisition mismatch (placeholder)
 * Requires purchase-requisition data to cross-check against the transaction.
 * Returns null until requisition integration is available.
 */
const checkRequisitionMismatch: RuleCheckFn = async (_tx, _rule) => {
  // Placeholder — requires purchase requisition data.
  return null
}

// ---------------------------------------------------------------------------
// Rule code → check function mapping
// ---------------------------------------------------------------------------

const RULE_CHECK_MAP: Record<string, RuleCheckFn> = {
  R01: checkSplitPayment,
  R02: checkNighttime,
  R03: checkLimitExceed,
  R04: checkMccProhibited,
  R05: checkDuplicateReceipt,
  R06: checkCardMismatch,
  R07: checkBusinessRegistration,
  R08: checkLocationAnomaly,
  R09: checkHolidayUse,
  R10: checkRequisitionMismatch,
}

// ---------------------------------------------------------------------------
// Engine entry point
// ---------------------------------------------------------------------------

/**
 * Run all active rules against a single transaction and return an array of
 * detection results. Only rules whose check function returns a non-null value
 * are included in the output.
 */
export async function runRules(
  transaction: Transaction,
  supabase: AnySupabaseClient
): Promise<RuleResult[]> {
  // 1. Load all active rules
  const { data: rules, error } = await supabase
    .from('audit_rules')
    .select('*')
    .eq('is_active', true)
    .order('rule_code', { ascending: true })

  if (error) {
    console.error('[RuleEngine] Failed to load rules:', error.message)
    return []
  }

  if (!rules || rules.length === 0) {
    return []
  }

  // 2. Execute each rule check in parallel
  const results = await Promise.allSettled(
    rules.map(async (rule) => {
      const checkFn = RULE_CHECK_MAP[rule.rule_code]
      if (!checkFn) return null
      return checkFn(transaction, rule, supabase)
    })
  )

  // 3. Collect non-null fulfilled results
  const detections: RuleResult[] = []

  for (const result of results) {
    if (result.status === 'fulfilled' && result.value != null) {
      detections.push(result.value)
    } else if (result.status === 'rejected') {
      console.error('[RuleEngine] Rule check failed:', result.reason)
    }
  }

  return detections
}
