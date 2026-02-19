// Supabase Edge Function: ocr-extract
// Extracts text from receipt images for cross-checking.

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { receipt_url, transaction_id } = await req.json()

    if (!receipt_url) {
      return new Response(
        JSON.stringify({ error: '영수증 URL이 필요합니다.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // In production, call OCR API here (e.g., Google Vision, Naver Clova OCR)
    // For demo, return simulated OCR result
    const mockOcrResult = {
      merchant_name: '시뮬레이션 가맹점',
      amount: 0,
      date: '2026-01-01',
      card_last4: '1234',
      biz_reg_no: '000-00-00000',
      raw_text: '[데모] OCR 추출 텍스트 시뮬레이션 - 실제 구현 시 Naver Clova OCR 또는 Google Vision API 연동',
    }

    return new Response(
      JSON.stringify({
        transaction_id,
        receipt_url,
        ocr_result: mockOcrResult,
        note: '데모 환경 — 실제 OCR API 미연동',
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
