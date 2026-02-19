import KpiCards from '@/components/dashboard/kpi-cards'
import RiskChart from '@/components/dashboard/risk-chart'
import RecentAlerts from '@/components/dashboard/recent-alerts'

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">대시보드</h1>
        <p className="mt-1 text-sm text-gray-500">
          AI 기반 경비지출 이상 탐지 현황 요약
        </p>
      </div>

      {/* KPI Cards */}
      <KpiCards
        totalCount={52}
        anomalyCount={30}
        detectionRate={57.7}
        avgScore={2.8}
      />

      {/* Charts + Alerts grid */}
      <div className="mt-6 grid grid-cols-2 gap-5">
        <RiskChart />
        <RecentAlerts />
      </div>
    </div>
  )
}
