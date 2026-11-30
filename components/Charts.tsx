"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import { PLAYERS, playerColor } from "@/lib/players";

type Row = Record<string, string | number | null>;

const axis = { stroke: "var(--text-2)", fontSize: 12, tickLine: false, axisLine: false } as const;

function shortDate(d: string) {
  const [, m, day] = d.split("-").map(Number);
  return `${m}/${day}`;
}

export function Legend() {
  return (
    <div className="legend">
      {PLAYERS.map((p) => (
        <span key={p}>
          <span className="dot" style={{ background: playerColor(p) }} />
          {p}
        </span>
      ))}
    </div>
  );
}

function Tip({ active, payload, label, format }: TooltipContentProps<number, string> & { format?: (l: string) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="tooltip">
      <div className="t">{format ? format(String(label)) : label}</div>
      {payload.map((p) => (
        <div key={String(p.dataKey)}>
          <span className="dot" style={{ background: playerColor(String(p.dataKey)) }} />
          {String(p.dataKey)}: <b>{p.value ?? "–"}</b>
        </div>
      ))}
    </div>
  );
}

function Lines({ data, step }: { data: Row[]; step?: boolean }) {
  return (
    <div className="chart">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
          <CartesianGrid stroke="var(--grid)" vertical={false} />
          <XAxis dataKey="date" tickFormatter={shortDate} {...axis} minTickGap={24} />
          <YAxis allowDecimals={false} {...axis} />
          <Tooltip
            content={(props) => <Tip {...(props as TooltipContentProps<number, string>)} format={shortDate} />}
            cursor={{ stroke: "var(--text-2)", strokeDasharray: "3 3" }}
          />
          {PLAYERS.map((p) => (
            <Line
              key={p}
              type={step ? "stepAfter" : "monotone"}
              dataKey={p}
              stroke={playerColor(p)}
              strokeWidth={2}
              dot={data.length < 40 ? { r: 3, strokeWidth: 2, fill: "var(--surface)" } : false}
              activeDot={{ r: 5, stroke: "var(--surface)", strokeWidth: 2 }}
              connectNulls
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function Bars({ data, xKey }: { data: Row[]; xKey: string }) {
  return (
    <div className="chart">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -12 }} barGap={2} barCategoryGap="25%">
          <CartesianGrid stroke="var(--grid)" vertical={false} />
          <XAxis dataKey={xKey} {...axis} />
          <YAxis allowDecimals={false} {...axis} />
          <Tooltip
            content={(props) => <Tip {...(props as TooltipContentProps<number, string>)} />}
            cursor={{ fill: "var(--surface-2)" }}
          />
          {PLAYERS.map((p) => (
            <Bar key={p} dataKey={p} fill={playerColor(p)} radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WinsOverTime({ data }: { data: Row[] }) {
  return <Lines data={data} step />;
}

export function ScoreTrend({ data }: { data: Row[] }) {
  return <Lines data={data} />;
}

export function AverageByGame({ data }: { data: Row[] }) {
  return <Bars data={data} xKey="game" />;
}

export function Distribution({ data }: { data: Row[] }) {
  return <Bars data={data} xKey="score" />;
}
