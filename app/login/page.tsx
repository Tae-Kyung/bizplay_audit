"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { User, ShieldCheck, Search, Settings } from "lucide-react";

const demoAccounts = [
  {
    role: "employee",
    label: "일반 직원",
    description: "경비 지출 및 영수증 제출",
    icon: User,
  },
  {
    role: "approver",
    label: "승인자",
    description: "경비 승인 및 반려 처리",
    icon: ShieldCheck,
  },
  {
    role: "auditor",
    label: "감사팀",
    description: "AI 감사 결과 검토 및 분석",
    icon: Search,
  },
  {
    role: "admin",
    label: "관리자",
    description: "시스템 설정 및 관리",
    icon: Settings,
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const handleLogin = (role: string) => {
    setLoading(role);
    localStorage.setItem("demo_role", role);
    router.push("/");
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4"
      style={{ backgroundColor: "#1a2332" }}
    >
      <div className="w-full max-w-md">
        {/* Brand header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white tracking-tight">
            AI 컴플라이언스
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            경비지출 감사 모듈
          </p>
        </div>

        {/* Login card */}
        <Card className="border-0 shadow-2xl">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl">
              AI 컴플라이언스 감사 모듈
            </CardTitle>
            <CardDescription>
              데모 계정으로 로그인
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {demoAccounts.map((account) => {
              const Icon = account.icon;
              const isLoading = loading === account.role;
              return (
                <Button
                  key={account.role}
                  variant="outline"
                  className="h-auto w-full justify-start gap-4 px-4 py-3.5 text-left transition-all duration-200 hover:border-[#4a90d9]/50 hover:bg-[#4a90d9]/5"
                  disabled={loading !== null}
                  onClick={() => handleLogin(account.role)}
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: "#4a90d9", opacity: isLoading ? 0.5 : 1 }}
                  >
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-semibold">
                      {account.label}
                    </span>
                    <span className="text-xs text-muted-foreground font-normal">
                      {account.description}
                    </span>
                  </div>
                  {isLoading && (
                    <div className="ml-auto">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#4a90d9] border-t-transparent" />
                    </div>
                  )}
                </Button>
              );
            })}
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-gray-500">
          &copy; 2026 비즈플레이 &mdash; Demo
        </p>
      </div>
    </div>
  );
}
