"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getScoreColor, getScoreLabel, getStatusLabel } from "@/lib/scoring";
import { sampleTransactions } from "@/lib/data/transactions";

type FilterTab = "all" | "pass" | "hold" | "reject" | "audit";

const filterTabs: { key: FilterTab; label: string }[] = [
  { key: "all", label: "전체" },
  { key: "pass", label: "통과" },
  { key: "hold", label: "보류" },
  { key: "reject", label: "반려" },
  { key: "audit", label: "감사" },
];

function countByStatus(status: FilterTab): number {
  if (status === "all") return sampleTransactions.length;
  return sampleTransactions.filter((t) => t.status === status).length;
}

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

export default function TransactionsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<FilterTab>("all");

  const filtered =
    activeTab === "all"
      ? sampleTransactions
      : sampleTransactions.filter((t) => t.status === activeTab);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">거래 목록</h1>
        <p className="mt-1 text-sm text-gray-500">
          전체 경비 거래 내역 및 AI 위험 분석 결과
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1 w-fit">
        {filterTabs.map((tab) => {
          const count = countByStatus(tab.key);
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`
                flex items-center gap-1.5 rounded-md px-3 py-1.5
                text-sm font-medium transition-all
                ${
                  isActive
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }
              `}
            >
              {tab.label}
              <span
                className={`
                  inline-flex items-center justify-center rounded-full
                  px-1.5 py-0.5 text-xs font-medium min-w-[20px]
                  ${
                    isActive
                      ? "bg-gray-900 text-white"
                      : "bg-gray-200 text-gray-600"
                  }
                `}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Table card */}
      <Card className="shadow-md">
        <CardHeader className="pb-0">
          <CardTitle className="text-base">거래 내역</CardTitle>
          <CardDescription>
            총 {filtered.length}건의 거래가 표시됩니다
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[140px]">일시</TableHead>
                <TableHead className="w-[120px]">사용자</TableHead>
                <TableHead>가맹점</TableHead>
                <TableHead className="text-right w-[120px]">금액</TableHead>
                <TableHead>용도</TableHead>
                <TableHead className="w-[100px] text-center">
                  위험스코어
                </TableHead>
                <TableHead className="w-[80px] text-center">상태</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((tx) => (
                <TableRow
                  key={tx.id}
                  className="cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => router.push(`/transactions/${tx.id}`)}
                >
                  <TableCell className="text-gray-600 text-xs">
                    {tx.date}
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">
                        {tx.user}
                      </p>
                      <p className="text-xs text-gray-400">{tx.dept}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-gray-700">
                    {tx.merchant}
                  </TableCell>
                  <TableCell className="text-right font-medium text-sm text-gray-900 tabular-nums">
                    {tx.amount.toLocaleString()}원
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {tx.purpose}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="inline-block h-3 w-3 rounded-full shrink-0"
                        style={{ backgroundColor: getScoreColor(tx.score) }}
                      />
                      <span className="text-xs font-medium text-gray-700">
                        {getScoreLabel(tx.score)}
                      </span>
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <span
                      className={`
                        inline-block rounded-full px-2.5 py-0.5
                        text-xs font-semibold
                        ${getStatusBadgeClasses(tx.status)}
                      `}
                    >
                      {getStatusLabel(tx.status)}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="h-24 text-center text-gray-400"
                  >
                    해당 상태의 거래가 없습니다.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
