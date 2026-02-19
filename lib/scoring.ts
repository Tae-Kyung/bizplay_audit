// ---------------------------------------------------------------------------
// Score calculation & helpers
// ---------------------------------------------------------------------------

/**
 * Calculate a risk score on a 1–5 scale from an array of detection results.
 *
 * Mapping (sum of score_delta values → score):
 *   0     → 1
 *   1     → 2
 *   2–3   → 3
 *   4–5   → 4
 *   6+    → 5
 */
export function calculateScore(
  detections: { score_delta: number }[]
): number {
  const total = detections.reduce((sum, d) => sum + d.score_delta, 0)

  if (total <= 0) return 1
  if (total === 1) return 2
  if (total <= 3) return 3
  if (total <= 5) return 4
  return 5
}

/**
 * Return a CSS colour string for a given risk score (1–5).
 */
export function getScoreColor(score: number): string {
  switch (score) {
    case 1:
      return '#22c55e' // green-500
    case 2:
      return '#84cc16' // lime-500
    case 3:
      return '#eab308' // yellow-500
    case 4:
      return '#f97316' // orange-500
    case 5:
      return '#ef4444' // red-500
    default:
      return '#6b7280' // gray-500
  }
}

/**
 * Return a Korean label describing the risk level for a given score.
 */
export function getScoreLabel(score: number): string {
  switch (score) {
    case 1:
      return '정상'
    case 2:
      return '주의'
    case 3:
      return '경고'
    case 4:
      return '위험'
    case 5:
      return '심각'
    default:
      return '알 수 없음'
  }
}

/**
 * Map a transaction status code to a Korean display label.
 */
export function getStatusLabel(status: string): string {
  switch (status) {
    case 'pass':
      return '통과'
    case 'hold':
      return '보류'
    case 'reject':
      return '반려'
    case 'audit':
      return '감사'
    default:
      return status
  }
}

/**
 * Derive an initial status from a risk score.
 *
 *   1–2  → pass
 *   3–4  → hold
 *   5    → audit
 */
export function getStatusFromScore(score: number): string {
  if (score <= 2) return 'pass'
  if (score <= 4) return 'hold'
  return 'audit'
}
