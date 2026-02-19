// Supabase Edge Function: check-biz-reg
// Verifies merchant business registration number against the National Tax Service API.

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
    const { merchant_id, transaction_id } = await req.json()

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Fetch merchant
    const { data: merchant } = await supabase
      .from('audit_merchants')
      .select('*')
      .eq('id', merchant_id)
      .single()

    if (!merchant) {
      return new Response(
        JSON.stringify({ error: '가맹점을 찾을 수 없습니다.' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // In production, call National Tax Service API here:
    // const ntsResponse = await fetch('https://api.odcloud.kr/api/nts-businessman/v1/status', ...)
    // For demo, use the merchant's biz_status field
    const isValid = merchant.biz_status === 'normal'
    const checkStatus = isValid ? 'match' : 'mismatch'

    // Save cross-check result
    if (transaction_id) {
      await supabase.from('audit_cross_check_results').insert({
        transaction_id,
        check_type: 'biz_reg',
        status: checkStatus,
        detail: {
          biz_reg_no: merchant.biz_reg_no,
          biz_status: merchant.biz_status,
          merchant_name: merchant.name,
          checked_at: new Date().toISOString(),
        },
      })

      // Update merchant last_checked_at
      await supabase
        .from('audit_merchants')
        .update({ last_checked_at: new Date().toISOString() })
        .eq('id', merchant_id)
    }

    return new Response(
      JSON.stringify({
        merchant_id,
        biz_reg_no: merchant.biz_reg_no,
        biz_status: merchant.biz_status,
        is_valid: isValid,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
