import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Insert rules
    const rules = [
      { id: 'R01', name: '쪼개기 결제', description: '동일 가맹점 단시간 분할 결제', category: 'split', score_delta: 2 },
      { id: 'R02', name: '심야 사용', description: '22:00~06:00 결제', category: 'time', score_delta: 1 },
      { id: 'R03', name: '한도 초과', description: '카테고리별 한도 초과 결제', category: 'amount', score_delta: 2 },
      { id: 'R04', name: 'MCC 금지 업종', description: '허용되지 않은 업종 코드 결제', category: 'mcc', score_delta: 3 },
      { id: 'R05', name: '영수증 중복', description: '동일 영수증 해시 다중 사용', category: 'receipt', score_delta: 3 },
      { id: 'R06', name: '카드 불일치', description: '영수증 카드번호와 결제 카드 상이', category: 'receipt', score_delta: 3 },
      { id: 'R07', name: '사업자 미확인', description: '국세청 API 사업자 상태 비정상', category: 'merchant', score_delta: 3 },
      { id: 'R08', name: '위치 이상', description: '결제 위치와 근무지 불일치', category: 'location', score_delta: 1 },
      { id: 'R09', name: '주말/공휴일 사용', description: '주말 또는 공휴일 결제', category: 'time', score_delta: 1 },
      { id: 'R10', name: '구매요청서 불일치', description: '구매요청서 대비 청구 내역 상이', category: 'process', score_delta: 2 },
    ]

    const { error: rulesError } = await supabase
      .from('audit_rules')
      .upsert(rules, { onConflict: 'id' })

    if (rulesError) {
      console.error('Rules seed error:', rulesError)
    }

    return NextResponse.json({
      success: true,
      message: '데모 데이터가 성공적으로 생성되었습니다.',
      rules_count: rules.length,
    })
  } catch (err) {
    console.error('[API/seed] Error:', err)
    return NextResponse.json({ error: '시드 데이터 생성 중 오류가 발생했습니다.' }, { status: 500 })
  }
}
