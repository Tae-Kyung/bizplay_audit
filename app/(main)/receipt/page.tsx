"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileCheck,
  FileX,
  ScanText,
  CreditCard,
  Building2,
  Hash,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type CheckStatus = "OK" | "MISMATCH";

interface CrossCheck {
  key: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  status: CheckStatus;
  detail: string;
}

interface ReceiptCase {
  id: string;
  merchant: string;
  amount: number;
  date: string;
  bizNumber: string;
  cardNumber: string;
  checks: CrossCheck[];
  verdict: "정상" | "위조 의심";
  confidence: number;
}

// ---------------------------------------------------------------------------
// Sample data
// ---------------------------------------------------------------------------

const receiptCases: ReceiptCase[] = [
  {
    id: "RCV-2026-0108-001",
    merchant: "한솥도시락 삼성점",
    amount: 7500,
    date: "2026-01-08 12:34",
    bizNumber: "123-45-67890",
    cardNumber: "5765-****-****-1234",
    checks: [
      {
        key: "card_match",
        label: "카드 매칭",
        icon: CreditCard,
        description: "카드사 EDI 거래 데이터 vs 영수증 대조",
        status: "OK",
        detail: "카드 승인번호 일치 (승인번호: 93847261)",
      },
      {
        key: "biz_reg",
        label: "사업자등록 검증",
        icon: Building2,
        description: "국세청 API 사업자 상태 조회",
        status: "OK",
        detail: "사업자 상태: 정상 영업중",
      },
      {
        key: "ocr_match",
        label: "OCR 텍스트 검증",
        icon: ScanText,
        description: "OCR 추출 텍스트 vs 청구 데이터 대조",
        status: "OK",
        detail: "금액, 일시, 가맹점명 모두 일치",
      },
      {
        key: "hash_dup",
        label: "영수증 해시",
        icon: Hash,
        description: "영수증 이미지 해시 중복 탐지",
        status: "OK",
        detail: "중복 영수증 없음 (해시: a3f7c2...)",
      },
    ],
    verdict: "정상",
    confidence: 98.5,
  },
  {
    id: "RCV-2026-0210-047",
    merchant: "명동칼국수 본점",
    amount: 32000,
    date: "2026-02-10 18:22",
    bizNumber: "456-78-90123",
    cardNumber: "9421-****-****-5678",
    checks: [
      {
        key: "card_match",
        label: "카드 매칭",
        icon: CreditCard,
        description: "카드사 EDI 거래 데이터 vs 영수증 대조",
        status: "OK",
        detail: "카드 승인번호 일치 (승인번호: 55120394)",
      },
      {
        key: "biz_reg",
        label: "사업자등록 검증",
        icon: Building2,
        description: "국세청 API 사업자 상태 조회",
        status: "MISMATCH",
        detail: "폐업 확인 (폐업일: 2025-11-30)",
      },
      {
        key: "ocr_match",
        label: "OCR 텍스트 검증",
        icon: ScanText,
        description: "OCR 추출 텍스트 vs 청구 데이터 대조",
        status: "MISMATCH",
        detail: "날짜 불일치: OCR 2025-11-28 vs 청구 2026-02-10",
      },
      {
        key: "hash_dup",
        label: "영수증 해시",
        icon: Hash,
        description: "영수증 이미지 해시 중복 탐지",
        status: "OK",
        detail: "중복 영수증 없음 (해시: d8e1b5...)",
      },
    ],
    verdict: "위조 의심",
    confidence: 92.3,
  },
  {
    id: "RCV-2026-0213-089",
    merchant: "진진짜라 서초점",
    amount: 41000,
    date: "2026-02-13 19:47",
    bizNumber: "789-01-23456",
    cardNumber: "3312-****-****-9012",
    checks: [
      {
        key: "card_match",
        label: "카드 매칭",
        icon: CreditCard,
        description: "카드사 EDI 거래 데이터 vs 영수증 대조",
        status: "OK",
        detail: "카드 승인번호 일치 (승인번호: 77839102)",
      },
      {
        key: "biz_reg",
        label: "사업자등록 검증",
        icon: Building2,
        description: "국세청 API 사업자 상태 조회",
        status: "OK",
        detail: "사업자 상태: 정상 영업중",
      },
      {
        key: "ocr_match",
        label: "OCR 텍스트 검증",
        icon: ScanText,
        description: "OCR 추출 텍스트 vs 청구 데이터 대조",
        status: "MISMATCH",
        detail: "금액 불일치: OCR 21,000원 vs 청구 41,000원",
      },
      {
        key: "hash_dup",
        label: "영수증 해시",
        icon: Hash,
        description: "영수증 이미지 해시 중복 탐지",
        status: "OK",
        detail: "중복 영수증 없음 (해시: f2c4a9...)",
      },
    ],
    verdict: "위조 의심",
    confidence: 87.8,
  },
];

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function CheckRow({ check }: { check: CrossCheck }) {
  const isOk = check.status === "OK";
  const IconComp = check.icon;

  return (
    <div
      className={`
        flex items-start gap-3 rounded-lg border-l-4 px-4 py-3
        ${isOk ? "border-l-emerald-500 bg-emerald-50/60" : "border-l-red-500 bg-red-50/60"}
      `}
    >
      <div className="flex items-center gap-2 shrink-0 mt-0.5">
        <IconComp className="h-4 w-4 text-gray-500" />
        {isOk ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
        ) : (
          <XCircle className="h-4 w-4 text-red-600" />
        )}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900">
            {check.label}
          </span>
          <span
            className={`
              inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide
              ${isOk ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}
            `}
          >
            {check.status}
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-0.5">{check.description}</p>
        <p
          className={`text-xs mt-1 font-medium ${
            isOk ? "text-emerald-700" : "text-red-700"
          }`}
        >
          {check.detail}
        </p>
      </div>
    </div>
  );
}

function ReceiptCard({ data }: { data: ReceiptCase }) {
  const isNormal = data.verdict === "정상";
  const mismatchCount = data.checks.filter(
    (c) => c.status === "MISMATCH"
  ).length;

  return (
    <Card className="shadow-sm">
      {/* Header */}
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isNormal ? (
              <FileCheck className="h-5 w-5 text-emerald-600" />
            ) : (
              <FileX className="h-5 w-5 text-red-600" />
            )}
            <CardTitle className="text-base">{data.id}</CardTitle>
          </div>
          <Badge
            className={
              isNormal
                ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                : "bg-red-100 text-red-700 border-red-200"
            }
          >
            {isNormal ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : (
              <AlertTriangle className="h-3 w-3" />
            )}
            {data.verdict}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Receipt info */}
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-2.5">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            영수증 정보
          </h4>
          <InfoRow label="가맹점" value={data.merchant} />
          <InfoRow
            label="금액"
            value={
              <span className="font-semibold text-gray-900">
                {data.amount.toLocaleString()}원
              </span>
            }
          />
          <InfoRow label="일시" value={data.date} />
          <InfoRow label="사업자번호" value={data.bizNumber} />
          <InfoRow
            label="카드번호"
            value={
              <span className="font-mono text-xs text-gray-500">
                {data.cardNumber}
              </span>
            }
          />
        </div>

        {/* Cross-check results */}
        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            교차검증 결과
          </h4>
          <div className="space-y-2">
            {data.checks.map((check) => (
              <CheckRow key={check.key} check={check} />
            ))}
          </div>
        </div>

        {/* Verdict bar */}
        <div
          className={`
            rounded-lg px-4 py-3 flex items-center justify-between
            ${isNormal ? "bg-emerald-600" : "bg-red-600"}
          `}
        >
          <div className="flex items-center gap-2">
            {isNormal ? (
              <CheckCircle2 className="h-5 w-5 text-white" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-white" />
            )}
            <span className="text-sm font-bold text-white">
              최종 판정: {data.verdict}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {!isNormal && mismatchCount > 0 && (
              <span className="text-xs text-white/80">
                불일치 {mismatchCount}건
              </span>
            )}
            <span className="text-sm font-bold text-white">
              신뢰도 {data.confidence}%
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-gray-400 w-20 shrink-0">{label}</span>
      <span className="text-sm text-gray-700">{value}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Summary stats
// ---------------------------------------------------------------------------

function SummaryBar() {
  const total = receiptCases.length;
  const normalCount = receiptCases.filter((c) => c.verdict === "정상").length;
  const suspectCount = total - normalCount;

  return (
    <div className="grid grid-cols-3 gap-4">
      <Card className="shadow-sm">
        <CardContent className="pt-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
              <ScanText className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">총 검증 건수</p>
              <p className="text-xl font-bold text-gray-900">{total}건</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="shadow-sm">
        <CardContent className="pt-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">정상 판정</p>
              <p className="text-xl font-bold text-emerald-700">
                {normalCount}건
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="shadow-sm">
        <CardContent className="pt-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">위조 의심</p>
              <p className="text-xl font-bold text-red-700">
                {suspectCount}건
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function ReceiptVerificationPage() {
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">영수증 검증</h1>
        <p className="mt-1 text-sm text-gray-500">
          AI 기반 영수증 위변조 탐지 및 교차검증
        </p>
      </div>

      {/* Summary KPI */}
      <SummaryBar />

      {/* Receipt cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {receiptCases.map((rc) => (
          <ReceiptCard key={rc.id} data={rc} />
        ))}
      </div>
    </div>
  );
}
