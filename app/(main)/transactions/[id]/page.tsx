"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Scale,
  Clock,
  Car,
  Gift,
  Scissors,
  AlertTriangle,
  Moon,
  ShoppingBag,
  Copy,
  FileWarning,
  FileX,
  Store,
  CreditCard,
  ScanText,
  Users,
  TrendingUp,
  Shield,
  MapPin,
  Calendar,
  Bot,
  ShieldCheck,
  FileCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getScoreColor, getScoreLabel, getStatusLabel } from "@/lib/scoring";
import { sampleTransactions } from "@/lib/data/transactions";

// Map icon name strings to Lucide components
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Clock,
  Car,
  Gift,
  Scissors,
  AlertTriangle,
  Moon,
  ShoppingBag,
  Copy,
  FileWarning,
  FileX,
  Store,
  CreditCard,
  ScanText,
  Users,
  TrendingUp,
  Shield,
  MapPin,
  Calendar,
};

function getStatusBadgeClasses(status: string): string {
  switch (status) {
    case "pass":
      return "bg-emerald-100 text-emerald-700";
    case "hold":
      return "bg-orange-100 text-orange-700";
    case "reject":
      return "bg-red-100 text-red-700";
    case "audit":
      return "bg-red-200 text-red-900";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function getPatternBorderColor(score: number): string {
  if (score >= 4) return "border-l-red-500";
  if (score >= 3) return "border-l-orange-400";
  return "border-l-yellow-400";
}

// Workflow step component
function WorkflowStep({
  label,
  active,
  color,
}: {
  label: string;
  active: boolean;
  color?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={`
          flex h-10 w-10 items-center justify-center rounded-full
          text-sm font-bold transition-all
          ${
            active
              ? color ?? "bg-blue-500 text-white"
              : "bg-gray-100 text-gray-400"
          }
        `}
      >
        {active ? (
          <CheckCircle2 className="h-5 w-5" />
        ) : (
          <div className="h-2 w-2 rounded-full bg-current" />
        )}
      </div>
      <span
        className={`text-xs font-medium ${
          active ? "text-gray-900" : "text-gray-400"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

function WorkflowArrow() {
  return (
    <div className="flex items-center px-1 -mt-5">
      <div className="h-px w-8 bg-gray-300" />
      <div className="h-0 w-0 border-l-[5px] border-l-gray-300 border-y-[4px] border-y-transparent" />
    </div>
  );
}

function getWorkflowResultColor(status: string): string {
  switch (status) {
    case "pass":
      return "bg-emerald-500 text-white";
    case "hold":
      return "bg-orange-500 text-white";
    case "reject":
      return "bg-red-500 text-white";
    case "audit":
      return "bg-red-700 text-white";
    default:
      return "bg-gray-500 text-white";
  }
}

export default function TransactionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const tx = sampleTransactions.find((t) => t.id === id);

  if (!tx) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <XCircle className="h-12 w-12 text-gray-300" />
        <p className="text-lg text-gray-500">거래를 찾을 수 없습니다</p>
        <Button variant="outline" onClick={() => router.push("/transactions")}>
          <ArrowLeft className="h-4 w-4" />
          목록으로 돌아가기
        </Button>
      </div>
    );
  }

  const handleAction = (action: string) => {
    const messages: Record<string, string> = {
      approve: `거래 ${tx.id}이(가) 승인되었습니다.`,
      reject: `거래 ${tx.id}이(가) 반려되었습니다.`,
      audit: `거래 ${tx.id}이(가) 감사 회부되었습니다.`,
    };
    alert(messages[action] ?? "처리되었습니다.");
  };

  return (
    <div className="space-y-6">
      {/* Back button + header */}
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push("/transactions")}
        >
          <ArrowLeft className="h-4 w-4" />
          목록
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            거래 상세 분석 &mdash; {tx.id}
          </h1>
        </div>
      </div>

      {/* Detail info grid */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-base">거래 정보</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            <InfoRow label="거래번호" value={tx.id} />
            <InfoRow label="일시" value={tx.date} />
            <InfoRow
              label="사용자"
              value={
                <span>
                  {tx.user}{" "}
                  <span className="text-xs text-gray-400">({tx.dept})</span>
                </span>
              }
            />
            <InfoRow label="승인자" value={tx.approver} />
            <InfoRow label="가맹점" value={tx.merchant} />
            <InfoRow
              label="금액"
              value={
                <span className="font-semibold text-gray-900">
                  {tx.amount.toLocaleString()}원
                </span>
              }
            />
            <InfoRow label="용도" value={tx.purpose} />
            <InfoRow
              label="상태"
              value={
                <span
                  className={`
                    inline-block rounded-full px-3 py-0.5
                    text-xs font-semibold
                    ${getStatusBadgeClasses(tx.status)}
                  `}
                >
                  {getStatusLabel(tx.status)}
                </span>
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Detected patterns */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-base">탐지된 부정 패턴</CardTitle>
        </CardHeader>
        <CardContent>
          {tx.patterns.length > 0 ? (
            <div className="space-y-3">
              {tx.patterns.map((pattern, i) => {
                const IconComp = iconMap[pattern.icon] ?? AlertTriangle;
                return (
                  <div
                    key={i}
                    className={`
                      flex items-start gap-3 rounded-lg border-l-4 bg-gray-50
                      px-4 py-3 ${getPatternBorderColor(tx.score)}
                    `}
                  >
                    <IconComp className="h-5 w-5 shrink-0 mt-0.5 text-gray-500" />
                    <span className="text-sm text-gray-700">
                      {pattern.text}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-4">
              <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
              <span className="text-sm font-medium text-emerald-700">
                이상 패턴이 탐지되지 않았습니다
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Risk score gauge */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-base">위험 스코어</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">AI 분석 결과</span>
              <span className="text-sm font-bold" style={{ color: getScoreColor(tx.score) }}>
                {tx.score} / 5 &mdash; {getScoreLabel(tx.score)}
              </span>
            </div>
            <div className="relative h-4 w-full rounded-full bg-gray-100 overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
                style={{
                  width: `${(tx.score / 5) * 100}%`,
                  backgroundColor: getScoreColor(tx.score),
                }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-400">
              <span>1 (정상)</span>
              <span>2 (주의)</span>
              <span>3 (경고)</span>
              <span>4 (위험)</span>
              <span>5 (심각)</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Workflow visualization */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-base">처리 워크플로우</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-start justify-center py-4">
            <WorkflowStep
              label="접수"
              active={true}
              color="bg-blue-500 text-white"
            />
            <WorkflowArrow />
            <div className="flex flex-col items-center gap-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500 text-white">
                <Bot className="h-5 w-5" />
              </div>
              <span className="text-xs font-medium text-gray-900">
                AI 분석
              </span>
            </div>
            <WorkflowArrow />
            <div className="flex flex-col items-center gap-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500 text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <span className="text-xs font-medium text-gray-900">
                규칙 검증
              </span>
            </div>
            <WorkflowArrow />
            <div className="flex flex-col items-center gap-1">
              <div
                className={`
                  flex h-10 w-10 items-center justify-center rounded-full
                  ${getWorkflowResultColor(tx.status)}
                `}
              >
                <FileCheck className="h-5 w-5" />
              </div>
              <span
                className={`
                  inline-block rounded-full px-2.5 py-0.5
                  text-xs font-semibold mt-0.5
                  ${getStatusBadgeClasses(tx.status)}
                `}
              >
                {getStatusLabel(tx.status)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action buttons */}
      <Card className="shadow-md">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <Button
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={() => handleAction("approve")}
            >
              <CheckCircle2 className="h-4 w-4" />
              승인
            </Button>
            <Button
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={() => handleAction("reject")}
            >
              <XCircle className="h-4 w-4" />
              반려
            </Button>
            <Button
              className="bg-slate-800 hover:bg-slate-900 text-white"
              onClick={() => handleAction("audit")}
            >
              <Scale className="h-4 w-4" />
              감사 회부
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Helper component for info rows
function InfoRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-sm text-gray-400 w-20 shrink-0">{label}</span>
      <span className="text-sm text-gray-700">{value}</span>
    </div>
  );
}
