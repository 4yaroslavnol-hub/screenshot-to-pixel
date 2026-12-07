import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Section } from "@/components/ui/section";
import { DemoLabel } from "@/components/demo-label";

export interface StressSettings {
  simulations: string;
  horizon: string;
  confidence: string;
  taxRate: number;
  seed: string;
}

const DEFAULTS: StressSettings = {
  simulations: "1000",
  horizon: "252",
  confidence: "95",
  taxRate: 23,
  seed: "42",
};

type Errors = Partial<Record<"horizon" | "seed", string>>;

/** UI input-range checks only; no modeling happens here. */
export function validateStressSettings(s: StressSettings): Errors {
  const errors: Errors = {};
  const horizon = Number(s.horizon);
  if (!Number.isInteger(horizon) || horizon < 21 || horizon > 2520)
    errors.horizon = "Ціле число від 21 до 2520";
  const seed = Number(s.seed);
  if (s.seed.trim() === "" || !Number.isInteger(seed) || seed < 0 || seed > 2_147_483_647)
    errors.seed = "Ціле число від 0 до 2 147 483 647";
  return errors;
}

export function StressTestPanel() {
  const [form, setForm] = useState<StressSettings>(DEFAULTS);
  const [errors, setErrors] = useState<Errors>({});
  const [saved, setSaved] = useState<StressSettings | null>(null);

  const update = <K extends keyof StressSettings>(key: K, value: StressSettings[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(null);
  };

  const apply = () => {
    const next = validateStressSettings(form);
    setErrors(next);
    setSaved(Object.keys(next).length === 0 ? form : null);
  };

  return (
    <Section
      id="stress"
      className="scroll-mt-20"
      title="Стрес-тестування"
      description="Параметри сценарного аналізу Монте-Карло. Розрахунок виконуватиме Python Backend."
      actions={<DemoLabel />}
    >
      <Card className="flex flex-col gap-5 p-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Кількість симуляцій">
            <Select value={form.simulations} onValueChange={(v) => update("simulations", v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["500", "1000", "5000", "10000"].map((v) => (
                  <SelectItem key={v} value={v}>
                    {Number(v).toLocaleString("uk-UA")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field
            label="Горизонт прогнозу"
            unit="торг. сесій"
            {...(errors.horizon ? { error: errors.horizon } : {})}
          >
            <Input
              type="number"
              inputMode="numeric"
              value={form.horizon}
              onChange={(e) => update("horizon", e.target.value)}
            />
          </Field>
          <Field label="Рівень довіри">
            <Select value={form.confidence} onValueChange={(v) => update("confidence", v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["90", "95", "99"].map((v) => (
                  <SelectItem key={v} value={v}>
                    {v}%
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Випадкове зерно (seed)" {...(errors.seed ? { error: errors.seed } : {})}>
            <Input
              type="number"
              inputMode="numeric"
              value={form.seed}
              onChange={(e) => update("seed", e.target.value)}
            />
          </Field>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <span id="tax-label" className="text-label text-text-secondary">
              Гіпотетична ставка податку
            </span>
            <span className="num text-value text-foreground">{form.taxRate}%</span>
          </div>
          <Slider
            aria-labelledby="tax-label"
            min={0}
            max={50}
            step={0.5}
            value={[form.taxRate]}
            onValueChange={(v) => update("taxRate", v[0] ?? 0)}
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button onClick={apply} className="sm:w-auto">
            Застосувати параметри демо-перегляду
          </Button>
          {saved ? (
            <p role="status" className="flex items-start gap-2 text-caption text-text-secondary">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              Параметри збережено для демонстрації. Реальний розрахунок стане доступним після
              підключення Python Backend.
            </p>
          ) : null}
        </div>
      </Card>
    </Section>
  );
}
