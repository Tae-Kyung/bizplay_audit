// Supabase Edge Function: process-transaction
// Receives a transaction ID, runs the rule engine, and updates the transaction status.
// Deploy with: supabase functions deploy process-transaction

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { transaction_id } = await req.json()

    if (!transaction_id) {
      return new Response(
        JSON.stringify({ error: '거래 ID가 필요합니다.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Fetch transaction
    const { data: tx, error: txErr } = await supabase
      .from('audit_transactions')
      .select('*')
      .eq('id', transaction_id)
      .single()

    if (txErr || !tx) {
      return new Response(
        JSON.stringify({ error: '거래를 찾을 수 없습니다.' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Fetch active rules
    const { data: rules } = await supabase
      .from('audit_rules')
      .select('*')
      .eq('is_active', true)
      .order('id')

    const detections: Array<{
      transaction_id: string
      rule_id: string
      rule_name: string
      score_delta: number
      detail: Record<string, unknown>
    }> = []

    for (const rule of rules ?? []) {
      let detected = false
      let detail: Record<string, unknown> = {}

      switch (rule.id) {
        case 'R01': { // Split payment
          const config = rule.config as { window_minutes?: number }
          const windowMin = config.window_minutes ?? 30
          const txDate = new Date(tx.datetime)
          const start = new Date(txDate.getTime() - windowMin * 60000)
          const end = new Date(txDate.getTime() + windowMin * 60000)
          const { data: nearby } = await supabase
            .from('audit_transactions')
            .select('id, amount')
            .eq('user_id', tx.user_id)
            .eq('merchant_id', tx.merchant_id)
            .neq('id', tx.id)
            .gte('datetime', start.toISOString())
            .lte('datetime', end.toISOString())
          if (nearby && nearby.length > 0) {
            detected = true
            detail = { nearby_count: nearby.length + 1, window_minutes: windowMin }
          }
          break
        }
        case 'R02': { // Nighttime
          const hour = new Date(tx.datetime).getHours()
          if (hour >= 22 || hour < 6) {
            detected = true
            detail = { hour }
          }
          break
        }
        case 'R05': { // Duplicate receipt
          if (tx.receipt_hash) {
            const { data: dups } = await supabase
              .from('audit_transactions')
              .select('id')
              .eq('receipt_hash', tx.receipt_hash)
              .neq('id', tx.id)
              .limit(1)
            if (dups && dups.length > 0) {
              detected = true
              detail = { duplicate_id: dups[0].id }
            }
          }
          break
        }
        case 'R09': { // Weekend
          const day = new Date(tx.datetime).getDay()
          if (day === 0 || day === 6) {
            detected = true
            detail = { day_of_week: day === 0 ? 'Sunday' : 'Saturday' }
          }
          break
        }
        default:
          break
      }

      if (detected) {
        detections.push({
          transaction_id,
          rule_id: rule.id,
          rule_name: rule.name,
          score_delta: rule.score_delta,
          detail,
        })
      }
    }

    // Calculate score
    const totalDelta = detections.reduce((s, d) => s + d.score_delta, 0)
    let score = 1
    if (totalDelta >= 6) score = 5
    else if (totalDelta >= 4) score = 4
    else if (totalDelta >= 2) score = 3
    else if (totalDelta >= 1) score = 2

    const status = score <= 2 ? 'pass' : score <= 4 ? 'hold' : 'audit'

    // Save detection results
    if (detections.length > 0) {
      await supabase.from('audit_detection_results').insert(detections)
    }

    // Update transaction
    await supabase
      .from('audit_transactions')
      .update({ risk_score: score, status })
      .eq('id', transaction_id)

    return new Response(
      JSON.stringify({ transaction_id, score, status, detections_count: detections.length }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
