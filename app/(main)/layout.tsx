"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Receipt,
  Network,
} from "lucide-react";

const navItems = [
  { label: "대시보드", icon: LayoutDashboard, href: "/" },
  { label: "거래 목록", icon: FileText, href: "/transactions" },
  { label: "영수증 검증", icon: Receipt, href: "/receipt" },
  { label: "관계도", icon: Network, href: "/graph" },
];

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 flex w-60 flex-col"
        style={{ backgroundColor: "#1a2332" }}
      >
        {/* Brand */}
        <div className="flex flex-col gap-1 px-6 py-6 border-b border-white/10">
          <h1 className="text-lg font-bold text-white tracking-tight">
            AI 컴플라이언스
          </h1>
          <p className="text-xs text-gray-400">
            경비지출 감사 모듈 v1.0
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  group flex items-center gap-3 rounded-lg px-3 py-2.5
                  text-sm font-medium transition-all duration-200
                  ${
                    active
                      ? "bg-white/10 text-white border-l-[3px] border-[#4a90d9] pl-[9px]"
                      : "text-gray-400 hover:bg-white/5 hover:text-gray-200 border-l-[3px] border-transparent pl-[9px]"
                  }
                `}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 transition-colors duration-200 ${
                    active
                      ? "text-[#4a90d9]"
                      : "text-gray-500 group-hover:text-gray-300"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10">
          <p className="text-[11px] text-gray-500">
            &copy; 2026 비즈플레이 &mdash; Demo
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className="ml-60 flex-1 min-h-screen bg-gray-50 p-8">
        {children}
      </main>
    </div>
  );
}
