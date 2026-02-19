'use client'

import { Activity, AlertTriangle, BarChart3, TrendingUp } from 'lucide-react'

interface KpiCardsProps {
  totalCount: number
  anomalyCount: number
  detectionRate: number
  avgScore: number
}

interface KpiCardData {
  label: string
  value: string
  sub: string
  color: string
  icon: React.ReactNode
}

export default function KpiCards({
  totalCount,
  anomalyCount,
  detectionRate,
  avgScore,
}: KpiCardsProps) {
  const cards: KpiCardData[] = [
    {
      label: '총 거래건수',
      value: totalCount.toLocaleString(),
      sub: '이번 달 전체 거래',
      color: '#3b82f6',
      icon: <BarChart3 className="h-5 w-5" style={{ color: '#3b82f6' }} />,
    },
    {
      label: '이상 탐지건수',
      value: anomalyCount.toLocaleString(),
      sub: '위험 스코어 2 이상',
      color: '#ef4444',
      icon: <AlertTriangle className="h-5 w-5" style={{ color: '#ef4444' }} />,
    },
    {
      label: '탐지율',
      value: `${detectionRate}%`,
      sub: '이상 거래 비율',
      color: '#f97316',
      icon: <TrendingUp className="h-5 w-5" style={{ color: '#f97316' }} />,
    },
    {
      label: '평균 위험 스코어',
      value: avgScore.toFixed(1),
      sub: '전체 거래 평균',
      color: '#22c55e',
      icon: <Activity className="h-5 w-5" style={{ color: '#22c55e' }} />,
    },
  ]

  return (
    <div className="grid grid-cols-4 gap-5">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-lg bg-white p-5 shadow-sm"
          style={{ borderLeft: `4px solid ${card.color}` }}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase text-gray-500">{card.label}</p>
            {card.icon}
          </div>
          <p className="mt-2 text-3xl font-bold">{card.value}</p>
          <p className="mt-1 text-xs text-gray-400">{card.sub}</p>
        </div>
      ))}
    </div>
  )
}
