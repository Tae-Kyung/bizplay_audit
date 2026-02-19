"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type NodeType = "employee" | "approver" | "merchant";

interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  x: number;
  y: number;
  detail: string;
}

interface GraphEdge {
  from: string;
  to: string;
  suspicious: boolean;
  label?: string;
}

interface CollusionPattern {
  id: number;
  title: string;
  participants: string;
  description: string;
  severity: number;
  details: string[];
}

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const nodes: GraphNode[] = [
  // Employees — left column (x ~120)
  { id: "emp-kim", label: "김민수", type: "employee", x: 120, y: 100, detail: "영업1팀 · 사원" },
  { id: "emp-han", label: "한지민", type: "employee", x: 120, y: 210, detail: "영업2팀 · 대리" },
  { id: "emp-park", label: "박서연", type: "employee", x: 120, y: 320, detail: "마케팅팀 · 사원" },
  { id: "emp-lee", label: "이준혁", type: "employee", x: 120, y: 430, detail: "기획팀 · 과장" },
  { id: "emp-jang", label: "장현우", type: "employee", x: 120, y: 540, detail: "총무팀 · 대리" },

  // Approvers — middle column (x ~450)
  { id: "apr-lee", label: "이정호", type: "approver", x: 450, y: 155, detail: "영업본부 · 팀장" },
  { id: "apr-choi", label: "최영미", type: "approver", x: 450, y: 320, detail: "마케팅본부 · 팀장" },
  { id: "apr-jung", label: "정대영", type: "approver", x: 450, y: 430, detail: "기획본부 · 부장" },
  { id: "apr-oh", label: "오세진", type: "approver", x: 450, y: 540, detail: "총무본부 · 팀장" },

  // Merchants — right column (x ~780)
  { id: "mer-gangnam", label: "강남식당", type: "merchant", x: 780, y: 100, detail: "음식점 · 강남구" },
  { id: "mer-vip", label: "VIP라운지 청담점", type: "merchant", x: 780, y: 210, detail: "유흥업소 · 강남구" },
  { id: "mer-saemaeul", label: "새마을식당 역삼점", type: "merchant", x: 780, y: 320, detail: "음식점 · 강남구" },
  { id: "mer-myeongdong", label: "명동칼국수 본점", type: "merchant", x: 780, y: 430, detail: "음식점 · 중구" },
];

const edges: GraphEdge[] = [
  // Suspicious paths
  { from: "emp-kim", to: "apr-lee", suspicious: true, label: "승인 요청 집중" },
  { from: "apr-lee", to: "mer-gangnam", suspicious: true, label: "3개월 연속 고액" },
  { from: "emp-han", to: "apr-lee", suspicious: true, label: "승인 요청 집중" },
  { from: "apr-lee", to: "mer-vip", suspicious: true, label: "반복 고액 결제" },

  // Normal paths
  { from: "emp-park", to: "apr-choi", suspicious: false },
  { from: "apr-choi", to: "mer-saemaeul", suspicious: false },
  { from: "emp-lee", to: "apr-jung", suspicious: false },
  { from: "emp-jang", to: "apr-oh", suspicious: false },
];

const collusionPatterns: CollusionPattern[] = [
  {
    id: 1,
    title: "김민수 — 이정호 — 강남식당",
    participants: "직원 → 승인자 → 가맹점",
    description: "3개월 연속 동일 가맹점에 고액 결제가 발생하며 금액이 점진적으로 증가하는 패턴이 탐지되었습니다.",
    severity: 5,
    details: [
      "2025-01: 180,000원",
      "2025-02: 195,000원",
      "2025-03: 210,000원",
      "금액 증가율: +8.3% → +7.7%",
      "동일 승인자(이정호)가 모든 건 승인",
    ],
  },
  {
    id: 2,
    title: "한지민 — 이정호 — VIP라운지 청담점",
    participants: "직원 → 승인자 → 가맹점",
    description: "월 누적 결제 금액이 기준치를 크게 초과하며, 동일 승인자가 반복 승인한 패턴입니다.",
    severity: 5,
    details: [
      "월 누적 금액: 605,000원",
      "기준 한도: 300,000원",
      "초과 비율: 201.7%",
      "동일 승인자(이정호)가 모든 건 승인",
      "유흥업소 업종 — 고위험 가맹점",
    ],
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const NODE_RADIUS = 26;

function nodeColor(type: NodeType): string {
  switch (type) {
    case "employee":
      return "#3B82F6"; // blue-500
    case "approver":
      return "#22C55E"; // green-500
    case "merchant":
      return "#6B7280"; // gray-500
  }
}

function nodeColorLight(type: NodeType): string {
  switch (type) {
    case "employee":
      return "#DBEAFE"; // blue-100
    case "approver":
      return "#DCFCE7"; // green-100
    case "merchant":
      return "#F3F4F6"; // gray-100
  }
}

function nodeIcon(type: NodeType): string {
  switch (type) {
    case "employee":
      return "E";
    case "approver":
      return "A";
    case "merchant":
      return "M";
  }
}

function severityColor(severity: number): string {
  if (severity >= 5) return "bg-red-100 text-red-700 border-red-200";
  if (severity >= 3) return "bg-orange-100 text-orange-700 border-orange-200";
  return "bg-yellow-100 text-yellow-700 border-yellow-200";
}

function getNode(id: string): GraphNode | undefined {
  return nodes.find((n) => n.id === id);
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function GraphPage() {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [selectedPattern, setSelectedPattern] = useState<number | null>(null);

  /** Nodes connected to the hovered node (directly) */
  const connectedNodeIds = hoveredNode
    ? edges
        .filter((e) => e.from === hoveredNode || e.to === hoveredNode)
        .flatMap((e) => [e.from, e.to])
    : [];

  function isNodeHighlighted(id: string): boolean {
    if (!hoveredNode) return true;
    return id === hoveredNode || connectedNodeIds.includes(id);
  }

  function isEdgeHighlighted(edge: GraphEdge): boolean {
    if (!hoveredNode) return true;
    return edge.from === hoveredNode || edge.to === hoveredNode;
  }

  return (
    <div className="space-y-6">
      {/* ---- Page header ---- */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">관계도 분석</h1>
        <p className="mt-1 text-sm text-gray-500">
          직원-승인자-가맹점 간 관계 네트워크 및 공모 패턴 탐지
        </p>
      </div>

      {/* ---- Network graph ---- */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-base">관계 네트워크 그래프</CardTitle>
          <CardDescription>
            노드 위에 마우스를 올리면 연결된 관계가 강조됩니다
          </CardDescription>
        </CardHeader>
        <CardContent>
          <svg
            viewBox="0 0 920 600"
            className="w-full rounded-lg border border-gray-200 bg-white"
            style={{ height: 600 }}
          >
            {/* Column labels */}
            <text x={120} y={40} textAnchor="middle" className="fill-blue-500 text-xs font-semibold">
              직원
            </text>
            <text x={450} y={40} textAnchor="middle" className="fill-green-600 text-xs font-semibold">
              승인자
            </text>
            <text x={780} y={40} textAnchor="middle" className="fill-gray-500 text-xs font-semibold">
              가맹점
            </text>

            {/* Dashed separator lines */}
            <line x1={285} y1={50} x2={285} y2={580} stroke="#E5E7EB" strokeWidth={1} strokeDasharray="4 4" />
            <line x1={615} y1={50} x2={615} y2={580} stroke="#E5E7EB" strokeWidth={1} strokeDasharray="4 4" />

            {/* ---- Edges ---- */}
            {edges.map((edge, i) => {
              const fromNode = getNode(edge.from);
              const toNode = getNode(edge.to);
              if (!fromNode || !toNode) return null;

              const highlighted = isEdgeHighlighted(edge);
              const opacity = highlighted ? 1 : 0.15;

              return (
                <g key={`edge-${i}`} style={{ opacity, transition: "opacity 0.2s" }}>
                  <line
                    x1={fromNode.x + NODE_RADIUS}
                    y1={fromNode.y}
                    x2={toNode.x - NODE_RADIUS}
                    y2={toNode.y}
                    stroke={edge.suspicious ? "#EF4444" : "#9CA3AF"}
                    strokeWidth={edge.suspicious ? 2.5 : 1.5}
                    strokeDasharray={edge.suspicious ? "8 4" : undefined}
                    markerEnd={edge.suspicious ? "url(#arrowRed)" : "url(#arrowGray)"}
                  />
                  {edge.label && (
                    <text
                      x={(fromNode.x + toNode.x) / 2}
                      y={(fromNode.y + toNode.y) / 2 - 8}
                      textAnchor="middle"
                      className="text-[10px]"
                      fill={edge.suspicious ? "#DC2626" : "#6B7280"}
                    >
                      {edge.label}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Arrow markers */}
            <defs>
              <marker id="arrowRed" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                <path d="M0,0 L8,3 L0,6" fill="#EF4444" />
              </marker>
              <marker id="arrowGray" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                <path d="M0,0 L8,3 L0,6" fill="#9CA3AF" />
              </marker>
            </defs>

            {/* ---- Nodes ---- */}
            {nodes.map((node) => {
              const highlighted = isNodeHighlighted(node.id);
              const isHovered = hoveredNode === node.id;
              const opacity = highlighted ? 1 : 0.2;

              return (
                <g
                  key={node.id}
                  style={{ opacity, transition: "opacity 0.2s", cursor: "pointer" }}
                  onMouseEnter={() => setHoveredNode(node.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                >
                  {/* Glow ring on hover */}
                  {isHovered && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={NODE_RADIUS + 6}
                      fill="none"
                      stroke={nodeColor(node.type)}
                      strokeWidth={2}
                      strokeOpacity={0.3}
                    />
                  )}

                  {/* Main circle */}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={NODE_RADIUS}
                    fill={nodeColorLight(node.type)}
                    stroke={nodeColor(node.type)}
                    strokeWidth={2}
                  />

                  {/* Icon character */}
                  <text
                    x={node.x}
                    y={node.y + 1}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={nodeColor(node.type)}
                    className="text-xs font-bold"
                    style={{ pointerEvents: "none" }}
                  >
                    {nodeIcon(node.type)}
                  </text>

                  {/* Name label */}
                  <text
                    x={node.x}
                    y={node.y + NODE_RADIUS + 16}
                    textAnchor="middle"
                    className="text-[11px] font-medium"
                    fill="#1F2937"
                    style={{ pointerEvents: "none" }}
                  >
                    {node.label}
                  </text>

                  {/* Tooltip on hover */}
                  {isHovered && (
                    <g>
                      <rect
                        x={node.x - 70}
                        y={node.y - NODE_RADIUS - 42}
                        width={140}
                        height={32}
                        rx={6}
                        fill="#1F2937"
                        fillOpacity={0.92}
                      />
                      {/* Tooltip arrow */}
                      <polygon
                        points={`${node.x - 5},${node.y - NODE_RADIUS - 10} ${node.x + 5},${node.y - NODE_RADIUS - 10} ${node.x},${node.y - NODE_RADIUS - 4}`}
                        fill="#1F2937"
                        fillOpacity={0.92}
                      />
                      <text
                        x={node.x}
                        y={node.y - NODE_RADIUS - 28}
                        textAnchor="middle"
                        fill="white"
                        className="text-[10px] font-semibold"
                      >
                        {node.label}
                      </text>
                      <text
                        x={node.x}
                        y={node.y - NODE_RADIUS - 16}
                        textAnchor="middle"
                        fill="#D1D5DB"
                        className="text-[9px]"
                      >
                        {node.detail}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </CardContent>
      </Card>

      {/* ---- Legend + Collusion details (2-col grid) ---- */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Legend */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">범례</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {/* Node types */}
              <div className="flex flex-wrap gap-4">
                <span className="inline-flex items-center gap-2 text-sm text-gray-700">
                  <span className="inline-block h-4 w-4 rounded-full border-2 border-blue-500 bg-blue-100" />
                  직원 (Employee)
                </span>
                <span className="inline-flex items-center gap-2 text-sm text-gray-700">
                  <span className="inline-block h-4 w-4 rounded-full border-2 border-green-500 bg-green-100" />
                  승인자 (Approver)
                </span>
                <span className="inline-flex items-center gap-2 text-sm text-gray-700">
                  <span className="inline-block h-4 w-4 rounded-full border-2 border-gray-500 bg-gray-100" />
                  가맹점 (Merchant)
                </span>
              </div>

              {/* Divider */}
              <hr className="border-gray-200" />

              {/* Edge types */}
              <div className="flex flex-wrap gap-4">
                <span className="inline-flex items-center gap-2 text-sm text-gray-700">
                  <svg width="32" height="8" className="shrink-0">
                    <line x1="0" y1="4" x2="32" y2="4" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="6 3" />
                  </svg>
                  공모 의심 관계
                </span>
                <span className="inline-flex items-center gap-2 text-sm text-gray-700">
                  <svg width="32" height="8" className="shrink-0">
                    <line x1="0" y1="4" x2="32" y2="4" stroke="#9CA3AF" strokeWidth="1.5" />
                  </svg>
                  정상 관계
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Collusion detail panel */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">공모 의심 패턴</CardTitle>
            <CardDescription>
              AI가 탐지한 주요 공모 의심 관계 상세 정보
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {collusionPatterns.map((pattern) => {
                const isOpen = selectedPattern === pattern.id;
                return (
                  <div
                    key={pattern.id}
                    className="rounded-lg border border-red-200 bg-red-50/50 p-4 transition-all"
                  >
                    {/* Header row */}
                    <button
                      type="button"
                      className="flex w-full items-start justify-between gap-3 text-left"
                      onClick={() =>
                        setSelectedPattern(isOpen ? null : pattern.id)
                      }
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-gray-900">
                            패턴 {pattern.id}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${severityColor(
                              pattern.severity
                            )}`}
                          >
                            위험도 {pattern.severity}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-medium text-red-700">
                          {pattern.title}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {pattern.participants}
                        </p>
                      </div>
                      <span className="mt-1 shrink-0 text-gray-400">
                        {isOpen ? "▲" : "▼"}
                      </span>
                    </button>

                    {/* Expandable details */}
                    {isOpen && (
                      <div className="mt-3 space-y-2 border-t border-red-200 pt-3">
                        <p className="text-xs leading-relaxed text-gray-700">
                          {pattern.description}
                        </p>
                        <ul className="space-y-1">
                          {pattern.details.map((d, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-1.5 text-xs text-gray-600"
                            >
                              <span className="mt-1 inline-block h-1 w-1 shrink-0 rounded-full bg-red-400" />
                              {d}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
