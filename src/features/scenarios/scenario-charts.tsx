import type { ReactNode } from "react";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";

import { Card } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Heading, Description, Meta } from "@/components/ui/typography";
import { DemoLabel } from "@/components/demo-label";
import { demoDistribution, demoFan, demoFanStartUsd, demoRiskMarkers } from "@/lib/demo-fixtures";
import { formatMoney } from "@/lib/format";

const fanConfig = {
  outer: { label: "5–95 перцентиль", color: "var(--chart-1)" },
  inner: { label: "25–75 перцентиль", color: "var(--chart-1)" },
  p50: { label: "Медіана", color: "var(--chart-1)" },
} satisfies ChartConfig;

const distConfig = { count: { label: "Сценаріїв", color: "var(--chart-1)" } } satisfies ChartConfig;

function ChartCard({
  title,
  children,
  note,
}: {
  title: string;
  children: ReactNode;
  note: string;
}) {
  return (
    <Card className="flex min-w-0 flex-col gap-3 p-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <Heading level="card" className="min-w-0">
          {title}
        </Heading>
        <DemoLabel />
      </div>
      {children}
      <Description>{note}</Description>
    </Card>
  );
}

export function ScenarioCharts() {
  const fanData = demoFan.map((p) => ({ ...p, outer: [p.p5, p.p95], inner: [p.p25, p.p75] }));
  const markers = [
    {
      label: "Медіана",
      value: formatMoney(demoRiskMarkers.medianUsd, "USD"),
      tone: "text-foreground",
    },
    {
      label: "5-й перцентиль",
      value: formatMoney(demoRiskMarkers.p5Usd, "USD"),
      tone: "text-foreground",
    },
    {
      label: "VaR 95%",
      value: `\u2212${formatMoney(demoRiskMarkers.var95Usd, "USD")}`,
      tone: "text-negative",
    },
    {
      label: "CVaR 95%",
      value: `\u2212${formatMoney(demoRiskMarkers.cvar95Usd, "USD")}`,
      tone: "text-negative",
    },
  ];
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard
        title="Сценарії Монте-Карло · USD"
        note="Ілюстративні перцентильні траєкторії. Це синтетичні дані, а не результат реальної симуляції."
      >
        <ChartContainer config={fanConfig} className="aspect-auto h-64 w-full">
          <ComposedChart data={fanData} margin={{ left: 4, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              label={{
                value: "торгові сесії",
                position: "insideBottomRight",
                offset: -2,
                fontSize: 10,
              }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={(v: number) => `${String(Math.round(v / 1000))}k`}
              domain={["dataMin - 1000", "dataMax + 1000"]}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ReferenceLine
              y={demoFanStartUsd}
              stroke="var(--border-strong)"
              strokeDasharray="4 4"
              label={{
                value: "Старт",
                position: "insideTopLeft",
                fontSize: 10,
                fill: "var(--muted-foreground)",
              }}
            />
            <Area dataKey="outer" stroke="none" fill="var(--color-outer)" fillOpacity={0.15} />
            <Area dataKey="inner" stroke="none" fill="var(--color-inner)" fillOpacity={0.3} />
            <Line dataKey="p50" stroke="var(--color-p50)" strokeWidth={2} dot={false} />
          </ComposedChart>
        </ChartContainer>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {["P5 / P95 — зовнішня смуга", "P25 / P75 — внутрішня смуга", "P50 — медіана"].map(
            (t) => (
              <Meta key={t}>{t}</Meta>
            ),
          )}
        </div>
      </ChartCard>
      <ChartCard
        title="Розподіл кінцевої вартості · USD"
        note="Статичні демонстраційні значення; VaR і CVaR не розраховуються у браузері."
      >
        <ChartContainer config={distConfig} className="aspect-auto h-64 w-full">
          <BarChart data={[...demoDistribution]} margin={{ left: 0, right: 8, top: 16 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} interval={1} />
            <YAxis tickLine={false} axisLine={false} width={32} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar
              dataKey="count"
              fill="var(--color-count)"
              fillOpacity={0.75}
              radius={[2, 2, 0, 0]}
            />
            <ReferenceLine
              x={demoRiskMarkers.p5Bin}
              stroke="var(--negative)"
              strokeDasharray="4 3"
              label={{ value: "P5 / VaR", position: "top", fontSize: 10, fill: "var(--negative)" }}
            />
            <ReferenceLine
              x={demoRiskMarkers.medianBin}
              stroke="var(--foreground)"
              strokeDasharray="4 3"
              label={{ value: "Медіана", position: "top", fontSize: 10, fill: "var(--foreground)" }}
            />
          </BarChart>
        </ChartContainer>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {markers.map((m) => (
            <div key={m.label} className="min-w-0 rounded-md border border-border-subtle p-2">
              <dt className="text-meta text-muted-foreground">{m.label}</dt>
              <dd className={`num text-caption font-semibold ${m.tone}`}>{m.value}</dd>
            </div>
          ))}
        </dl>
      </ChartCard>
    </div>
  );
}
