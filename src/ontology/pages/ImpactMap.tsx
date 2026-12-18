import { useMemo, useState } from "react";
import { useNetwork, useScenario, KIND_LABEL } from "../hooks/useScenario";
import { money } from "../lib/severity";
import { AskCortex } from "../components/AskCortex";
import { BuiltOn } from "../components/SourceBadge";
import { EntityMap, hitColor, hitScore } from "../components/EntityMap";

/** Where the shock lands: the entities on the map, and per entity which lever ties the cash up and how many days move. */
export default function ImpactMap() {
  const { net } = useNetwork();
  const { disruption, result, plan } = useScenario();
  const [sel, setSel] = useState<string | null>(null);
  const impacts = useMemo(() => new Map(result?.entities.map((e) => [e.node_id, e]) ?? []), [result]);

  if (!net) return <div className="text-sm text-slate-500">Loading entities…</div>;
  if (!result) return <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Run a scenario in Scenario Studio first.</div>;
  const focus = sel ? impacts.get(sel) : null;
  const ent = sel ? net.entities.find((e) => e.node_id === sel) : null;
  const s = result.shock;
  const levers = (id: string) => (plan?.actions ?? []).filter((a) => (a.company_code ?? String(a.object_key).split("/")[0]) === id
    || (a.plant && String(a.plant).slice(0, 2) === id.slice(0, 2)));

  return (
    <div className="space-y-4">
      <BuiltOn walks="Working Capital Scenario delays Customer, shortens terms of Vendor, builds Material Plant and drains Cash Position; DSO, DPO and DIO are measured on AR Item, AP Item and Material Plant." />
      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <div className="space-y-2">
          <EntityMap entities={net.entities} links={[]} impacts={impacts} selected={sel} onSelect={setSel} height={460} />
          <div className="flex flex-wrap gap-3 text-[11px] text-slate-500">
            {[["#dc2626", "most cash tied up"], ["#f97316", "hit"], ["#facc15", "touched"], ["#29B5E8", "not hit"]].map(([c, l]) => (
              <span key={l} className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />{l}</span>
            ))}
            <span>colour = cash tied up against a quarter of the entity's liquidity · click an entity</span>
          </div>
          {ent && (
            <div className="rounded-xl border border-gray-200 bg-white p-4 text-xs shadow-md">
              <div className="mb-2 text-sm font-semibold text-slate-800">{ent.node_name} <span className="text-slate-500">({ent.node_id}, {ent.source_system})</span></div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1 md:grid-cols-3">
                <div>AR <b>{money(ent.ar_usd)}</b></div><div>AP <b>{money(ent.ap_usd)}</b></div><div>Inventory <b>{money(ent.inventory_usd)}</b></div>
                <div>Revenue a day <b>{money(ent.daily_revenue_usd)}</b></div><div>Purchases a day <b>{money(ent.daily_purchases_usd)}</b></div><div>COGS a day <b>{money(ent.daily_cogs_usd)}</b></div>
                <div>Liquidity <b>{money(ent.liquidity_usd)}</b></div><div>NWC <b>{money(ent.nwc_usd)}</b></div><div>CCC <b>{ent.ccc.toFixed(0)} days</b></div>
              </div>
              {focus && <div className="mt-2 rounded bg-slate-50 p-2" style={{ borderLeft: `4px solid ${hitColor(hitScore(focus))}` }}>
                After the shock: {money(focus.cashTiedUsd)} tied up, CCC {focus.cccAfter.toFixed(0)} days, liquidity {money(focus.liquidityAfter)}.
                {" "}{levers(ent.node_id).length} governed actions in the plan touch this entity.
              </div>}
            </div>
          )}
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-800">Where the cash goes</h3>
          <div className="flex gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[11px] font-bold text-white">1</div>
            <div><div className="text-xs font-semibold text-slate-800">{KIND_LABEL[s.kind]}</div>
              <div className="text-xs text-slate-600">{s.label ?? s.targets.join(", ")}: {s.severity} days over a {s.durationDays}-day horizon.</div></div>
          </div>
          {result.entities.map((e, i) => (
            <div key={e.node_id} className="flex gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ background: hitColor(hitScore(e)) }}>{i + 2}</div>
              <div><div className="text-xs font-semibold text-slate-800">{e.node_id} {e.node_name}</div>
                <div className="text-xs text-slate-600">
                  {[e.arTiedUsd && `receivables +${money(e.arTiedUsd)} (DSO ${e.dsoBefore.toFixed(0)} → ${e.dsoAfter.toFixed(0)})`,
                    e.apOutUsd && `payables paid ${money(e.apOutUsd)} sooner (DPO ${e.dpoBefore.toFixed(0)} → ${e.dpoAfter.toFixed(0)})`,
                    e.stockTiedUsd && `stock +${money(e.stockTiedUsd)} (DIO ${e.dioBefore.toFixed(0)} → ${e.dioAfter.toFixed(0)})`].filter(Boolean).join("; ")}.
                </div></div>
            </div>
          ))}
          <div className="flex gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-700 text-[11px] font-bold text-white">{result.entities.length + 2}</div>
            <div><div className="text-xs font-semibold text-slate-800">Group</div>
              <div className="text-xs text-slate-600">{money(result.totals.cashTiedUsd)} tied up, CCC {result.totals.cccBefore.toFixed(1)} → {result.totals.cccAfter.toFixed(1)} days, carrying cost {money(result.totals.carryingCostUsd)}.</div></div>
          </div>
          {disruption && <AskCortex topic="ripple" args={{ disruption }} label="Ask Cortex where the cash goes"
            suggestions={["Which entity ties up the most cash, and through which lever?", "How much of this is receivables vs stock?"]} />}
        </div>
      </div>
    </div>
  );
}
