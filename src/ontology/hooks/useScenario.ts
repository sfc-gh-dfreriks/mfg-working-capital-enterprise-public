import { useCallback, useEffect, useState } from "react";
import { api, type FinNetwork, type FinPlan, type FinResult, type Preset, type Shock } from "../lib/api";

/**
 * Shared scenario state for the Studio, Impact Map, Mitigation and Execute pages.
 *
 * Held in a module-level store rather than React context so a scenario survives navigation between the pages
 * (the app shell routes with a switch, not a router).
 */
interface Store {
  disruption: Shock | null;
  result: FinResult | null;
  plan: FinPlan | null;
  error: string | null;
  running: boolean;
}

let store: Store = { disruption: null, result: null, plan: null, error: null, running: false };
const listeners = new Set<() => void>();

function set(patch: Partial<Store>) {
  store = { ...store, ...patch };
  listeners.forEach((l) => l());
}

export const DEFAULT_DISRUPTION: Shock = {
  kind: "dso", targets: ["BR01"], severity: 20, durationDays: 90,
  label: "DSO slip: BR01 customers pay 20 days later",
};

export function useScenario() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);

  const run = useCallback(async (d: Shock) => {
    set({ running: true, error: null, disruption: d });
    try {
      const { result, plan } = await api.scSimulate(d);
      set({ result, plan, running: false });
    } catch (e: any) {
      set({ error: String(e?.message || e), running: false, result: null, plan: null });
    }
  }, []);

  const reset = useCallback(() => set({ disruption: null, result: null, plan: null, error: null }), []);
  return { ...store, run, reset };
}

let netCache: FinNetwork | null = null;
let presetCache: Preset[] | null = null;

/** The entities, their links and inputs, and the presets. Fetched once and cached module-wide. */
export function useNetwork() {
  const [net, setNet] = useState<FinNetwork | null>(netCache);
  const [presets, setPresets] = useState<Preset[] | null>(presetCache);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let dead = false;
    if (!netCache) {
      api.scNetwork().then((n) => { netCache = n; if (!dead) setNet(n); }).catch((e) => { if (!dead) setError(String(e.message || e)); });
    }
    if (!presetCache) {
      api.scPresets().then((p) => { presetCache = p; if (!dead) setPresets(p); }).catch(() => { /* presets are a convenience */ });
    }
    return () => { dead = true; };
  }, []);
  return { net, presets, error };
}

export const KIND_LABEL: Record<string, string> = {
  dso: "DSO slip",
  dpo: "DPO squeeze",
  dio: "DIO build",
  ccc: "All three",
};

export const KIND_HINT: Record<string, string> = {
  dso: "Customers of the chosen entities pay later. Every extra day ties up a day of revenue in receivables.",
  dpo: "Suppliers of the chosen entities shorten their terms. Every day lost pays a day of purchases sooner.",
  dio: "Demand at the chosen entities drops and stock builds. Every extra day ties up a day of COGS in inventory.",
  ccc: "All three at once: customers pay later, suppliers want paying sooner, stock builds.",
};

/** What the severity slider means for each kind. */
export const SEVERITY_LABEL: Record<string, string> = { dso: "Days later", dpo: "Days shorter", dio: "Extra days of stock", ccc: "Days on each lever" };
export const DURATION_LABEL: Record<string, string> = { dso: "Horizon (days)", dpo: "Horizon (days)", dio: "Horizon (days)", ccc: "Horizon (days)" };
