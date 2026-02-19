import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { runRules } from '@/lib/rules/engine'
import { calculateScore } from '@/lib/scoring'
import { getStatusFromScore } from '@/lib/scoring'

export async function POST(request: NextRequest) {
  try {
    const { transaction_id } = await request.json()

    if (!transaction_id) {
      return NextResponse.json({ error: '거래 ID가 필요합니다.' }, { status: 400 })
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Fetch transaction
    const { data: transaction, error: txError } = await supabase
      .from('audit_transactions')
      .select('*')
      .eq('id', transaction_id)
      .single()

    if (txError || !transaction) {
      return NextResponse.json({ error: '거래를 찾을 수 없습니다.' }, { status: 404 })
    }

    // Run rules
    const detections = await runRules(transaction, supabase)

    // Calculate score
    const score = calculateScore(detections)
    const status = getStatusFromScore(score)

    // Save detection results
    if (detections.length > 0) {
      const insertData = detections.map((d) => ({
        transaction_id,
        rule_id: d.rule_id,
        rule_name: d.rule_name,
        score_delta: d.score_delta,
        detail: d.detail,
      }))

      await supabase.from('audit_detection_results').insert(insertData)
    }

    // Update transaction score and status
    await supabase
      .from('audit_transactions')
      .update({ risk_score: score, status })
      .eq('id', transaction_id)

    return NextResponse.json({
      transaction_id,
      detections,
      score,
      status,
    })
  } catch (err) {
    console.error('[API/detect] Error:', err)
    return NextResponse.json({ error: '처리 중 오류가 발생했습니다.' }, { status: 500 })
  }
}
