import { describe, expect, it } from "vitest";

import { validateStressSettings } from "@/features/scenarios/stress-test-panel";

const base = { simulations: "1000", horizon: "252", confidence: "95", taxRate: 23, seed: "42" };

describe("validateStressSettings", () => {
  it("accepts the defaults", () => expect(validateStressSettings(base)).toEqual({}));
  it("rejects a horizon outside 21–2520", () =>
    expect(validateStressSettings({ ...base, horizon: "5" }).horizon).toBeDefined());
  it("rejects an empty seed", () =>
    expect(validateStressSettings({ ...base, seed: "" }).seed).toBeDefined());
});
