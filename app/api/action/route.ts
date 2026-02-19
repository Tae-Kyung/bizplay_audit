import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(request: NextRequest) {
  try {
    const { transaction_id, action, actor_id, actor_name, comment } = await request.json()

    if (!transaction_id || !action || !actor_id || !actor_name) {
      return NextResponse.json({ error: '필수 파라미터가 누락되었습니다.' }, { status: 400 })
    }

    const validActions = ['approve', 'reject', 'refer_audit', 'request_explanation']
    if (!validActions.includes(action)) {
      return NextResponse.json({ error: '유효하지 않은 액션입니다.' }, { status: 400 })
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Get current transaction status
    const { data: tx, error: txError } = await supabase
      .from('audit_transactions')
      .select('status')
      .eq('id', transaction_id)
      .single()

    if (txError || !tx) {
      return NextResponse.json({ error: '거래를 찾을 수 없습니다.' }, { status: 404 })
    }

    // Determine new status
    const statusMap: Record<string, string> = {
      approve: 'pass',
      reject: 'reject',
      refer_audit: 'audit',
      request_explanation: 'hold',
    }
    const newStatus = statusMap[action]

    // Insert action record
    await supabase.from('audit_actions').insert({
      transaction_id,
      actor_id,
      action,
      comment: comment || null,
    })

    // Update transaction status
    await supabase
      .from('audit_transactions')
      .update({ status: newStatus })
      .eq('id', transaction_id)

    return NextResponse.json({
      transaction_id,
      action,
      previous_status: tx.status,
      new_status: newStatus,
    })
  } catch (err) {
    console.error('[API/action] Error:', err)
    return NextResponse.json({ error: '처리 중 오류가 발생했습니다.' }, { status: 500 })
  }
}
