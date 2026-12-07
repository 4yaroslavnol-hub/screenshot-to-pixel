import { createFileRoute } from "@tanstack/react-router";
import { FlaskConical } from "lucide-react";

import { BacktestPanel } from "@/features/backtest/backtest-panel";
import { AppShell } from "@/components/layout/app-shell";
import { Heading, Text } from "@/components/ui/typography";
import { DEMO_MODE_ENABLED } from "@/lib/demo-fixtures";
import { PortfolioOverview, AllocationSection } from "@/features/portfolio/portfolio-overview";
import { PerformanceChart } from "@/features/analytics/performance-chart";
import { StressTestPanel } from "@/features/scenarios/stress-test-panel";
import { ScenarioCharts } from "@/features/scenarios/scenario-charts";
import { MethodologySection } from "@/features/methodology/methodology-section";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Моделювання портфеля та стрес-тести · USD/UAH" },
      {
        name: "description",
        content:
          "Моделювання інвестиційного портфеля зі стрес-тестами, валютним ризиком і умовним оподаткуванням.",
      },
      { property: "og:title", content: "Моделювання портфеля та стрес-тести · USD/UAH" },
      {
        property: "og:description",
        content:
          "Аналітика портфеля для українських інвесторів: валютний ризик і умовне оподаткування.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <AppShell>
      <div className="flex flex-col gap-4">
        <div>
          <Heading level="page">Моделювання портфеля та стрес-тестування</Heading>
          <Text className="mt-1 max-w-3xl">
            Портфель із п'яти активів, оцінений у USD та гривні, з урахуванням валютного ризику й
            умовного податку.
          </Text>
        </div>
        {DEMO_MODE_ENABLED ? (
          <div
            role="note"
            className="flex items-start gap-3 rounded-md border border-warning/40 bg-warning-muted p-3"
          >
            <FlaskConical className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
            <div className="min-w-0">
              <p className="font-mono text-label text-warning">ДЕМО-РЕЖИМ · СИНТЕТИЧНІ ДАНІ</p>
              <p className="mt-0.5 text-caption text-text-secondary">
                Дані наведені виключно для демонстрації інтерфейсу та не є реальними ринковими
                котируваннями або результатами фінансової моделі.
              </p>
            </div>
          </div>
        ) : null}
      </div>
      <BacktestPanel />
      <PortfolioOverview />
      <AllocationSection />
      <PerformanceChart />
      <StressTestPanel />
      <ScenarioCharts />
      <MethodologySection />
    </AppShell>
  );
}
