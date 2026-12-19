'use client';

import React from 'react';

interface ReadinessRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}

export function ReadinessRing({
  percentage,
  size = 84,
  strokeWidth = 7,
  label,
}: ReadinessRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="inline-flex flex-col items-center gap-1 shrink-0">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="cpc-glow-mint">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--cpc-grid)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--cpc-teal)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="transition-all duration-500"
        />
        <text
          x={size / 2}
          y={size / 2 + 5}
          textAnchor="middle"
          fontSize={size >= 90 ? 18 : 15}
          fontWeight="700"
          fill="var(--cpc-heading)"
          className="tabular-nums"
        >
          {clamped}%
        </text>
      </svg>
      {label && (
        <span className="text-[11px] font-medium text-[#475569] dark:text-[#94A3B8]">
          {label}
        </span>
      )}
    </div>
  );
}

export interface RadarAxisItem {
  label: string;
  userValue: number; // 0..100
  targetValue: number; // 0..100
}

export function SkillRadarChart({
  axes,
  height = 220,
}: {
  axes: RadarAxisItem[];
  height?: number;
}) {
  const safeAxes = axes.slice(0, 6);
  if (safeAxes.length < 3) return null;

  const cx = 150;
  const cy = 110;
  const maxR = 72;
  const levels = [0.33, 0.66, 1];

  const getPoint = (index: number, ratio: number) => {
    const angle = (Math.PI * 2 * index) / safeAxes.length - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const toPolygon = (ratios: number[]) =>
    ratios
      .map((r, i) => {
        const p = getPoint(i, r);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <svg
      width="100%"
      height={height}
      viewBox="0 0 300 220"
      className="overflow-visible select-none"
      role="img"
      aria-label="Skill Gap Radar Chart"
    >
      {/* Concentric polygons */}
      {levels.map((lvl) => (
        <polygon
          key={lvl}
          points={toPolygon(safeAxes.map(() => lvl))}
          fill="none"
          stroke="var(--cpc-grid)"
          strokeWidth="1"
        />
      ))}

      {/* Axis lines */}
      {safeAxes.map((_, i) => {
        const end = getPoint(i, 1);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={end.x}
            y2={end.y}
            stroke="var(--cpc-grid)"
            strokeWidth="1"
          />
        );
      })}

      {/* Target Benchmark polygon */}
      <polygon
        points={toPolygon(safeAxes.map((a) => Math.max(0.1, Math.min(1, a.targetValue / 100))))}
        fill="var(--cpc-benchmark)"
        fillOpacity="0.14"
        stroke="var(--cpc-benchmark)"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />

      {/* User polygon */}
      <polygon
        points={toPolygon(safeAxes.map((a) => Math.max(0.08, Math.min(1, a.userValue / 100))))}
        fill="var(--cpc-primary)"
        fillOpacity="0.2"
        stroke="var(--cpc-primary)"
        strokeWidth="2"
        className="cpc-glow-cyan"
      />

      {/* Labels */}
      {safeAxes.map((axis, i) => {
        const p = getPoint(i, 1.24);
        const anchor =
          Math.abs(p.x - cx) < 12 ? 'middle' : p.x > cx ? 'start' : 'end';
        const shortLabel =
          axis.label.length > 15 ? `${axis.label.slice(0, 14)}…` : axis.label;
        return (
          <text
            key={axis.label + i}
            x={p.x}
            y={p.y + 3}
            textAnchor={anchor}
            fontSize="10.5"
            fontWeight="500"
            fill="var(--cpc-body)"
          >
            {shortLabel}
          </text>
        );
      })}
    </svg>
  );
}

export interface WeeklyBarItem {
  label: string;
  planned: number;
  completed: number;
}

export function WeeklyHoursChart({
  data,
  height = 195,
}: {
  data: WeeklyBarItem[];
  height?: number;
}) {
  if (!data || data.length === 0) return null;

  const maxVal = Math.max(
    4,
    ...data.map((d) => Math.max(d.planned, d.completed))
  );
  const chartW = 360;
  const chartH = 190;
  const padL = 34;
  const padR = 12;
  const padT = 18;
  const padB = 28;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const groupW = innerW / data.length;
  const barW = Math.min(14, Math.max(8, groupW * 0.28));

  const ticks = [0, Math.round(maxVal / 2), Math.ceil(maxVal)];

  return (
    <svg
      width="100%"
      height={height}
      viewBox={`0 0 ${chartW} ${chartH}`}
      role="img"
      aria-label="Weekly Study Hours Chart"
    >
      {ticks.map((t) => {
        const y = padT + innerH - (t / maxVal) * innerH;
        return (
          <g key={t}>
            <line
              x1={padL}
              y1={y}
              x2={chartW - padR}
              y2={y}
              stroke="var(--cpc-grid)"
              strokeWidth="1"
            />
            <text
              x={padL - 6}
              y={y + 3}
              textAnchor="end"
              fontSize="10"
              fill="var(--cpc-body)"
              className="tabular-nums"
            >
              {t}h
            </text>
          </g>
        );
      })}

      {data.map((d, i) => {
        const gx = padL + i * groupW + groupW / 2;
        const pH = (d.planned / maxVal) * innerH;
        const cH = (d.completed / maxVal) * innerH;
        return (
          <g key={d.label + i}>
            <rect
              x={gx - barW - 1.5}
              y={padT + innerH - pH}
              width={barW}
              height={Math.max(2, pH)}
              rx="3"
              fill="var(--cpc-grid)"
            />
            <rect
              x={gx + 1.5}
              y={padT + innerH - cH}
              width={barW}
              height={Math.max(d.completed > 0 ? 3 : 0, cH)}
              rx="3"
              fill="var(--cpc-teal)"
              className="cpc-glow-mint"
            />
            <text
              x={gx}
              y={chartH - 8}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="500"
              fill="var(--cpc-body)"
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function HorizontalMetricBars({
  items,
}: {
  items: { label: string; value: number; max: number; tone?: 'primary' | 'teal' | 'accent' }[];
}) {
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct = item.max > 0 ? Math.min(100, Math.round((item.value / item.max) * 100)) : 0;
        const barColor =
          item.tone === 'teal'
            ? 'bg-[#0D9488] dark:bg-[#34D399]'
            : item.tone === 'accent'
              ? 'bg-[#94A3B8] dark:bg-[#A78BFA]'
              : 'bg-[#2563EB] dark:bg-[#06B6D4]';
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9] truncate pr-2">
                {item.label}
              </span>
              <span className="font-semibold tabular-nums text-[#475569] dark:text-[#94A3B8] shrink-0">
                {item.value}/{item.max}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
