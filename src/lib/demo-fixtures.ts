/**
 * SYNTHETIC DEMO FIXTURES — illustrative values for the UI preview only.
 *
 * Nothing here is a Yahoo Finance quote, an official NBU rate, a verified
 * historical return or a Monte Carlo result. Values are static and
 * deterministic so the dashboard renders before the Python backend exists.
 * Isolated on purpose: future API responses must never be merged with these.
 * Disable the whole demo by setting DEMO_MODE_ENABLED to false.
 */
import type { AssetSymbol } from "@/config/assets";

export const DEMO_MODE_ENABLED = true;

export const demoSummary = {
  initialCapitalUah: 1_000_000,
  portfolioValueUsd: 31_850,
  portfolioValueUahGross: 1_312_400,
  portfolioValueUahNet: 1_240_548,
  hypotheticalTaxLiabilityUah: 71_852,
  cagrPct: 9.6,
  annualVolatilityPct: 14.2,
  sharpeRatio: 0.61,
  maxDrawdownPct: -18.4,
} as const;

export interface DemoAllocation {
  symbol: AssetSymbol;
  name: string;
  weightPct: number;
}

export const demoAllocation: readonly DemoAllocation[] = [
  { symbol: "SPY", name: "S&P 500", weightPct: 35 },
  { symbol: "QQQ", name: "Nasdaq-100", weightPct: 20 },
  { symbol: "GLD", name: "Золото", weightPct: 15 },
  { symbol: "TLT", name: "Облігації Казначейства США", weightPct: 20 },
  { symbol: "BTC-USD", name: "Bitcoin", weightPct: 10 },
];

const MONTHS = ["січ", "лют", "бер", "кві", "тра", "чер", "лип", "сер", "вер", "жов", "лис", "гру"];

export interface DemoPerformancePoint {
  label: string;
  usd: number;
  uahGross: number;
  uahNet: number;
}

/** Normalized index (start = 100), monthly, 36 points. Shape only, not data. */
export const demoPerformance: readonly DemoPerformancePoint[] = Array.from(
  { length: 37 },
  (_, i) => {
    const wave = Math.sin(i / 2.6) * 4 - (i > 8 && i < 15 ? 7 : 0);
    const usd = 100 + i * 0.75 + wave;
    const uahGross = usd * (1 + i * 0.0035);
    const uahNet = 100 + (uahGross - 100) * 0.77;
    return {
      label: `${MONTHS[i % 12] ?? ""} ${String(22 + Math.floor(i / 12))}`,
      usd: Math.round(usd * 10) / 10,
      uahGross: Math.round(uahGross * 10) / 10,
      uahNet: Math.round(uahNet * 10) / 10,
    };
  },
);

export interface DemoFanPoint {
  label: string;
  p5: number;
  p25: number;
  p50: number;
  p75: number;
  p95: number;
}

/** Illustrative percentile paths in USD over ~252 trading sessions. Not a simulation. */
export const demoFanStartUsd = 31_850;
export const demoFan: readonly DemoFanPoint[] = Array.from({ length: 13 }, (_, i) => {
  const t = i / 12;
  const spread = Math.sqrt(t);
  const mid = demoFanStartUsd * (1 + 0.05 * t);
  const r = (k: number) => Math.round(mid * (1 + k * spread));
  return {
    label: `${String(i * 21)}`,
    p5: r(-0.17),
    p25: r(-0.08),
    p50: r(0),
    p75: r(0.085),
    p95: r(0.2),
  };
});

export interface DemoDistributionBin {
  label: string;
  count: number;
}

/** Illustrative histogram of final values (USD, 1,000 scenarios). */
export const demoDistribution: readonly DemoDistributionBin[] = [
  [22, 6],
  [24, 14],
  [26, 30],
  [28, 62],
  [30, 118],
  [32, 176],
  [34, 192],
  [36, 160],
  [38, 112],
  [40, 66],
  [42, 38],
  [44, 18],
  [46, 8],
].map(([k, count]) => ({ label: `${String(k)}k`, count: count ?? 0 }));

export const demoRiskMarkers = {
  medianUsd: 33_400,
  medianBin: "34k",
  p5Usd: 26_900,
  p5Bin: "26k",
  var95Usd: 4_950,
  cvar95Usd: 6_420,
} as const;
