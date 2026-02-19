'use client'

interface Alert {
  id: number
  type: string
  description: string
  timestamp: string
  score: number
}

const alerts: Alert[] = [
  {
    id: 1,
    type: '위조 영수증 탐지',
    description: '최민수, ㈜골든푸드 120,000원',
    timestamp: '2026-02-15 13:00',
    score: 5,
  },
  {
    id: 2,
    type: '공모 의심',
    description: '박지훈↔이수진, 반복 승인 패턴',
    timestamp: '2026-02-14 11:00',
    score: 4,
  },
  {
    id: 3,
    type: '쪼개기 결제',
    description: '김영호, 스타벅스 강남점 49,000원 × 2',
    timestamp: '2026-02-13 14:15',
    score: 3,
  },
  {
    id: 4,
    type: '심야 사용',
    description: '장현우, CU 서초역점 새벽 3:50',
    timestamp: '2026-02-19 03:50',
    score: 3,
  },
  {
    id: 5,
    type: '공모 의심',
    description: '오승환, ㈜드림오피스 680,000원',
    timestamp: '2026-02-19 10:00',
    score: 4,
  },
]

function getDotColor(score: number): string {
  if (score >= 5) return '#ef4444'
  if (score >= 3) return '#f97316'
  return '#facc15'
}

export default function RecentAlerts() {
  return (
    <div className="rounded-lg bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-base font-semibold text-gray-800">
        최근 알림
      </h3>
      <ul className="space-y-4">
        {alerts.map((alert) => (
          <li key={alert.id} className="flex items-start gap-3">
            {/* Dot indicator */}
            <span
              className="mt-1.5 block h-2.5 w-2.5 flex-shrink-0 rounded-full"
              style={{ backgroundColor: getDotColor(alert.score) }}
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm">
                <span className="font-bold text-gray-900">{alert.type}</span>
                <span className="ml-1 text-gray-600">
                  &mdash; {alert.description}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-gray-400">
                {alert.timestamp}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
