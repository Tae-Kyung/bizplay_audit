// Supabase Edge Function: notify
// Sends notifications (email, Slack, etc.) for high-risk transactions.

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { transaction_id, risk_score, status, recipients } = await req.json()

    if (!transaction_id || !risk_score) {
      return new Response(
        JSON.stringify({ error: '거래 ID와 위험 점수가 필요합니다.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // In production, send actual notifications:
    // - Email via SendGrid/Resend
    // - Slack webhook
    // - Push notification

    const notification = {
      type: risk_score >= 5 ? 'urgent' : risk_score >= 3 ? 'warning' : 'info',
      title: risk_score >= 5
        ? `[긴급] 감사 회부 거래 발생 (${transaction_id})`
        : `[주의] 이상 거래 탐지 (${transaction_id})`,
      body: `위험 점수: ${risk_score}/5, 상태: ${status}`,
      recipients: recipients ?? ['auditor@company.com'],
      sent_at: new Date().toISOString(),
    }

    console.log('[notify] Notification:', JSON.stringify(notification))

    return new Response(
      JSON.stringify({
        success: true,
        notification,
        note: '데모 환경 — 실제 알림 미발송',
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
