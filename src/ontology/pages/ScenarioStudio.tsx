import { useEffect, useMemo, useState } from "react";
import { DEFAULT_DISRUPTION, DURATION_LABEL, KIND_HINT, KIND_LABEL, SEVERITY_LABEL, useNetwork, useScenario } from "../hooks/useScenario";
import { money } from "../lib/severity";
import type { Shock, ShockKind } from "../lib/api";
import { AskCortex } from "../components/AskCortex";
import { BuiltOn } from "../components/SourceBadge";
import { MetricCard } from "../components/Cards";
import { EntityMap } from "../components/EntityMap";

const KINDS: ShockKind[] = ["dso", "dpo", "dio", "ccc"];

/** Build a working capital shock, run it, and read what it ties up at each entity. */
export default function ScenarioStudio() {
  const { net, presets, error: netError } = useNetwork();
  const { disruption, result, plan, running, error, run } = useScenario();
  const [draft, setDraft] = useState<Shock>(disruption ?? DEFAULT_DISRUPTION);

  useEffect(() => {
    if (net && !result && !running && !error) run(draft);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [net]);

  const toggle = (id: string) => setDraft((d) => {
    const has = d.targets.includes(id);
    const targets = has ? d.targets.filter((t) => t !== id) : [...d.targets, id];
    return { ...d, targets: targets.length ? targets : d.targets, label: undefined };
  });
  const impacts = useMemo(() => new Map(result?.entities.map((e) => [e.node_id, e]) ?? []), [result]);
  const t = result?.totals;

  if (netError) return <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{netError}</div>;

  return (
    <div className="space-y-4">
      <BuiltOn walks="Shocks run on the governed concepts: Customer owes AR Item and pays on Payment Terms; Vendor is owed AP Item; Material Plant is stocked by Legal Entity; DSO, DPO, DIO and the Cash Conversion Cycle measure them. Inputs are the ONTOLOGY.SCN_* views those concepts bind." />

      {presets && (
        <div className="grid gap-3 md:grid-cols-3">
          {presets.map((p) => (
            <button key={p.id} onClick={() => { const d = { ...p }; setDraft(d); run(d); }}
              className={`rounded-xl border p-3 text-left shadow-sm transition hover:border-sky-400 ${disruption?.label === p.label ? "border-sky-500 bg-sky-50" : "border-gray-200 bg-white"}`}>
              <div className="text-[10px] font-semibold uppercase tracking-wide text-sky-700">{KIND_LABEL[p.kind]}</div>
              <div className="text-sm font-semibold text-slate-800">{p.label}</div>
              <div className="mt-1 text-xs text-slate-500">{p.blurb}</div>
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4 shadow-md">
          <h3 className="text-sm font-semibold text-slate-800">Build a shock</h3>
          <div className="grid grid-cols-2 gap-2">
            {KINDS.map((k) => (
              <button key={k} onClick={() => setDraft((d) => ({ ...d, kind: k, label: undefined }))}
                className={`rounded-lg border px-2 py-1.5 text-xs font-medium ${draft.kind === k ? "border-sky-500 bg-sky-50 text-sky-800" : "border-gray-200 text-slate-600 hover:bg-slate-50"}`}>
                {KIND_LABEL[k]}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500">{KIND_HINT[draft.kind]}</p>
          <div>
            <div className="mb-1 text-xs font-medium text-slate-600">Entities</div>
            <div className="space-y-1">
              {net?.entities.map((e) => (
                <label key={e.node_id} className="flex items-center gap-2 text-xs text-slate-700">
                  <input type="checkbox" checked={draft.targets.includes(e.node_id)} onChange={() => toggle(e.node_id)} />
                  {e.node_id} {e.city} · DSO {e.dso.toFixed(0)} · DIO {e.dio.toFixed(0)} · DPO {e.dpo.toFixed(0)}
                </label>
              ))}
            </div>
          </div>
          <label className="block text-xs text-slate-600">{SEVERITY_LABEL[draft.kind]}: <b>{draft.severity}</b>
            <input type="range" className="w-full" min={1} max={45} step={1} value={draft.severity}
              onChange={(e) => setDraft((d) => ({ ...d, severity: Number(e.target.value), label: undefined }))} />
          </label>
          <label className="block text-xs text-slate-600">{DURATION_LABEL[draft.kind]}: <b>{draft.durationDays}</b>
            <input type="range" className="w-full" min={30} max={365} step={15} value={draft.durationDays}
              onChange={(e) => setDraft((d) => ({ ...d, durationDays: Number(e.target.value), label: undefined }))} />
          </label>
          <button onClick={() => run({ ...draft, label: draft.label ?? `${KIND_LABEL[draft.kind]}: ${draft.targets.join(", ")} ${draft.severity} days` })}
            disabled={running || !draft.targets.length}
            className="w-full rounded-lg bg-sky-600 px-3 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50">
            {running ? "Running…" : "Run scenario"}
          </button>
          {error && <div className="text-xs text-red-600">{error}</div>}
        </div>

        <div className="space-y-3">
          {t && plan && (
            <div className="grid gap-3 md:grid-cols-4">
              <MetricCard label="Cash tied up" value={money(t.cashTiedUsd)} sub={`${t.entitiesHit} entit${t.entitiesHit === 1 ? "y" : "ies"}`}
                accent="from-red-50 to-rose-50 border-red-200" />
              <MetricCard label="Group CCC" value={`${t.cccAfter.toFixed(1)} days`} sub={`was ${t.cccBefore.toFixed(1)} (revenue-weighted)`} />
              <MetricCard label="Carrying cost" value={money(t.carryingCostUsd)} sub="over the horizon" />
              <MetricCard label="Released by the plan" value={`${plan.totals.protectedPct}%`} sub={`${money(plan.totals.protectedUsd)} · ${plan.totals.actions} S/4HANA actions`}
                accent="from-emerald-50 to-green-50 border-emerald-200" />
            </div>
          )}
          {net && <EntityMap entities={net.entities} links={[]} impacts={impacts} height={320} />}
          {result && (
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-md">
              <h3 className="mb-2 text-sm font-semibold text-slate-800">Entities hit</h3>
              <table className="w-full text-xs">
                <thead className="text-left text-slate-500"><tr>
                  <th className="py-1">Entity</th><th className="text-right">AR tied up</th><th className="text-right">AP paid sooner</th>
                  <th className="text-right">Stock tied up</th><th className="text-right">DSO</th><th className="text-right">DPO</th><th className="text-right">DIO</th><th className="text-right">CCC</th>
                </tr></thead>
                <tbody>
                  {result.entities.map((e) => (
                    <tr key={e.node_id} className="border-t border-slate-100">
                      <td className="py-1 font-medium text-slate-800">{e.node_id} <span className="font-normal text-slate-500">{e.currency}</span></td>
                      <td className="text-right">{money(e.arTiedUsd)}</td><td className="text-right">{money(e.apOutUsd)}</td><td className="text-right">{money(e.stockTiedUsd)}</td>
                      <td className="text-right">{e.dsoBefore.toFixed(0)} → {e.dsoAfter.toFixed(0)}</td>
                      <td className="text-right">{e.dpoBefore.toFixed(0)} → {e.dpoAfter.toFixed(0)}</td>
                      <td className="text-right">{e.dioBefore.toFixed(0)} → {e.dioAfter.toFixed(0)}</td>
                      <td className="text-right font-semibold">{e.cccBefore.toFixed(0)} → {e.cccAfter.toFixed(0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <ul className="mt-3 list-disc space-y-0.5 pl-4 text-[11px] text-slate-500">{result.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>
            </div>
          )}
          {disruption && <AskCortex topic="scenario" args={{ disruption }} label="Ask Cortex about this scenario"
            suggestions={["Where is the cash tied up, and what releases it fastest?", "What does this do to the cash conversion cycle?"]} />}
        </div>
      </div>
    </div>
  );
}
