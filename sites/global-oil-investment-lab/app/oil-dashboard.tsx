"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Activity, ArrowUpRight, Database, Droplets, Landmark, ShieldCheck } from "lucide-react";
import { cnoocQuarters, companies, interpolateScenario, type CompanyId } from "@/lib/oil-data";

const fmt = (n: number, digits = 1) => n.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits });

export default function OilDashboard() {
  const [activeId, setActiveId] = useState<CompanyId>("cnooc");
  const [oil, setOil] = useState(80);
  const [mobileMetric, setMobileMetric] = useState<"eps" | "earnings">("eps");
  const active = companies.find((company) => company.id === activeId)!;
  const activeScenario = interpolateScenario(active, oil);
  const peerScenario = useMemo(() => companies.map((company) => ({
    name: company.shortName,
    ...interpolateScenario(company, oil),
  })), [oil]);

  return (
    <main className="min-h-screen bg-[var(--ink)] text-[var(--paper)]">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07111ae8] backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-4 px-4 py-3 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-cyan-300/30 bg-cyan-300/10 text-cyan-200"><Droplets size={18} /></div>
            <div className="min-w-0"><p className="truncate text-[11px] font-semibold uppercase tracking-[.18em] text-cyan-200/70">Global Oil Investment Lab</p><p className="truncate text-sm font-semibold">石油公司盈利與估值系統</p></div>
          </div>
          <div className="hidden items-center gap-2 text-xs text-slate-400 md:flex"><span className="h-2 w-2 rounded-full bg-emerald-400" />資料截點 2026Q2</div>
        </div>
      </header>

      <section className="mx-auto max-w-[1480px] px-4 pb-16 pt-5 sm:px-7">
        <div className="mb-5 flex gap-2 overflow-x-auto pb-1 scrollbar-none" aria-label="選擇公司">
          {companies.map((company) => (
            <button key={company.id} onClick={() => setActiveId(company.id)} className={`company-tab ${activeId === company.id ? "company-tab-active" : ""}`}>
              <span>{company.shortName}</span><small>{company.ticker}</small>
            </button>
          ))}
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(330px,.85fr)]">
          <section className="panel min-w-0 overflow-hidden">
            <div className="border-b border-white/10 p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div><div className="mb-2 flex items-center gap-2"><span className="status actual">MARKET</span><span className="text-xs text-slate-400">{active.route}</span></div><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{active.shortName}</h1><p className="mt-1 text-sm text-slate-400">{active.name} · {active.ticker}</p></div>
                <div className="text-right"><p className="font-mono text-3xl font-semibold">{active.priceCurrency}{fmt(active.price, 2)}</p><p className="mt-1 text-xs text-slate-500">{active.priceAsOf}</p></div>
              </div>
              <p className="mt-6 max-w-3xl text-base leading-7 text-slate-200">{active.thesis}</p>
            </div>
            <div className="grid grid-cols-2 divide-x divide-y divide-white/10 sm:grid-cols-4 sm:divide-y-0">
              <Metric label="市值" value={active.marketCap} />
              <Metric label="估值" value={active.pe} />
              <Metric label="資產負債表" value={active.balance} />
              <Metric label="最新產量" value={active.production} />
            </div>
          </section>

          <section className="panel min-w-0 p-5 sm:p-6">
            <div className="flex items-center justify-between"><div><p className="eyebrow">OIL SCENARIO</p><h2 className="mt-1 text-xl font-semibold">{active.benchmark}</h2></div><p className="font-mono text-3xl font-semibold text-cyan-200">US${oil}</p></div>
            <input aria-label="油價情景" className="scenario-slider mt-7 w-full" type="range" min="60" max="120" step="1" value={oil} onChange={(event) => setOil(Number(event.target.value))} />
            <div className="mt-2 flex justify-between font-mono text-[11px] text-slate-500"><span>$60</span><span>$80</span><span>$100</span><span>$120</span></div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <ScenarioMetric label="經常盈利" value={`${active.currency.split(" ")[0]} ${fmt(activeScenario.earnings)}`} />
              <ScenarioMetric label="EPS" value={fmt(activeScenario.eps, 2)} />
              <ScenarioMetric label="股息能力" value={`${fmt(activeScenario.eps * active.payout, 2)} /股`} />
              <ScenarioMetric label="情景狀態" value={oil < 70 ? "壓力" : oil > 95 ? "上行情景" : "基準區間"} />
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-500"><span className="status assumption">ASSUMPTION</span> 產量、氣價、成本、稅率及匯率保持公司基準；油價只改變價格相關項目。</p>
          </section>
        </div>

        <section className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
          <div className="panel min-w-0 p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">PEER SENSITIVITY</p><h2 className="mt-1 text-xl font-semibold">四公司油價敏感度</h2></div><div className="segmented"><button className={mobileMetric === "eps" ? "active" : ""} onClick={() => setMobileMetric("eps")}>EPS</button><button className={mobileMetric === "earnings" ? "active" : ""} onClick={() => setMobileMetric("earnings")}>盈利</button></div></div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%"><BarChart data={peerScenario} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}><CartesianGrid vertical={false} stroke="rgba(255,255,255,.08)"/><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }}/><YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }}/><Tooltip contentStyle={{ background: "#0b1722", border: "1px solid rgba(255,255,255,.12)", borderRadius: 12 }} formatter={(value) => [fmt(Number(value), 2), mobileMetric === "eps" ? "EPS" : "經常盈利"]}/><Bar dataKey={mobileMetric} fill="#67e8f9" radius={[8,8,2,2]} /></BarChart></ResponsiveContainer>
            </div>
            <p className="mt-2 text-xs text-slate-500">跨幣種「盈利」柱只用於觀察各公司自身敏感度，不可直接比較絕對高低；EPS 亦受股本與 ADR 比例影響。</p>
          </div>
          <div className="panel p-5 sm:p-6"><p className="eyebrow">INVESTMENT MAP</p><h2 className="mt-1 text-xl font-semibold">決策重點</h2><div className="mt-5 space-y-3"><Insight icon={<ShieldCheck size={17}/>} label="護城河" text={active.advantage}/><Insight icon={<Landmark size={17}/>} label="主要風險" text={active.risk}/><Insight icon={<Activity size={17}/>} label="催化劑" text={active.catalyst}/></div></div>
        </section>

        <section className="panel mt-4 p-5 sm:p-6"><div className="mb-4 flex items-center justify-between gap-3"><div><p className="eyebrow">LATEST REPORTED QUARTER</p><h2 className="mt-1 text-xl font-semibold">2026Q2 官方披露錨點</h2></div><span className="status actual">ACTUAL</span></div><div className="grid grid-cols-2 gap-2 lg:grid-cols-4">{active.latestActual.map((item) => <ScenarioMetric key={item.label} label={item.label} value={item.value}/>)}</div>{activeId === "cop" && <p className="mt-3 text-xs leading-5 text-slate-500">* COP 淨債務為現金＋短期投資−短債及長債；季度營運租賃負債未單獨披露，未納入。</p>}{activeId === "oxy" && <p className="mt-3 text-xs leading-5 text-slate-500">* OXY 淨負債按現金＋短期存款−有息借款−融資租賃−營運租賃計算；2026Q2 OxyChem 已列作終止經營。</p>}{activeId === "pbr" && <p className="mt-3 text-xs leading-5 text-slate-500">PBR 情景按官方 Brent 每 +US$10 ≈ 年度 OCF +US$5bn 校準，再用分析假設轉為經常盈利；ADR EPS 以每 ADR 代表兩股計。</p>}</section>

        {activeId === "cnooc" ? <CnoocHistory /> : <PeerModel companyId={activeId} oil={oil} />}

        <section className="panel mt-4 p-5 sm:p-6"><div className="flex items-center gap-2"><Database size={17} className="text-cyan-300"/><h2 className="text-lg font-semibold">資料與方法</h2></div><div className="mt-4 grid gap-4 text-sm leading-6 text-slate-400 md:grid-cols-3"><p><b className="text-slate-200">季度拆分：</b>Q1／Q3 採獨立季報；Q2＝H1−Q1、Q4＝FY−9M，只適用可相加項目。價格與比率不作相減。</p><p><b className="text-slate-200">統一淨現金：</b>現金及等價物＋三個月以上、一年內定存−有息借款−租賃負債。缺少拆項時標示為待核對。</p><p><b className="text-slate-200">模型限制：</b>網站所示歷史為 Actual／Derived；油價敏感度為 Assumption。樣本內擬合不是樣本外預測準確率。</p></div><div className="mt-5 flex flex-wrap gap-2">{active.sources.map((source) => <a className="source-link" key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label}<ArrowUpRight size={13}/></a>)}</div></section>
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) { return <div className="min-h-24 p-4 sm:p-5"><p className="text-[11px] uppercase tracking-[.12em] text-slate-500">{label}</p><p className="mt-2 text-sm font-semibold leading-5 text-slate-100">{value}</p></div>; }
function ScenarioMetric({ label, value }: { label: string; value: string }) { return <div className="rounded-xl border border-white/10 bg-white/[.035] p-3"><p className="text-[10px] uppercase tracking-[.12em] text-slate-500">{label}</p><p className="mt-1 font-mono text-base font-semibold text-slate-100">{value}</p></div>; }
function Insight({ icon, label, text }: { icon: React.ReactNode; label: string; text: string }) { return <div className="rounded-xl border border-white/10 bg-white/[.025] p-4"><div className="mb-2 flex items-center gap-2 text-cyan-200">{icon}<b className="text-xs uppercase tracking-[.1em]">{label}</b></div><p className="text-sm leading-6 text-slate-300">{text}</p></div>; }

function CnoocHistory() {
  return <section className="panel mt-4 p-5 sm:p-6"><div className="mb-5"><p className="eyebrow">18 QUARTERS · ACTUAL / DERIVED</p><h2 className="mt-1 text-xl font-semibold">883 季度盈利對標 Brent</h2></div><div className="h-[330px]"><ResponsiveContainer width="100%" height="100%"><LineChart data={cnoocQuarters} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}><CartesianGrid vertical={false} stroke="rgba(255,255,255,.08)"/><XAxis dataKey="period" interval={2} axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 10 }}/><YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 10 }}/><YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 10 }}/><Tooltip contentStyle={{ background: "#0b1722", border: "1px solid rgba(255,255,255,.12)", borderRadius: 12 }}/><Line yAxisId="left" type="monotone" dataKey="recurring" name="扣非盈利 RMB bn" stroke="#67e8f9" strokeWidth={2.5} dot={false}/><Line yAxisId="right" type="monotone" dataKey="brent" name="Brent US$/bbl" stroke="#f59e0b" strokeWidth={2} dot={false}/></LineChart></ResponsiveContainer></div><div className="quarter-scroll mt-4">{cnoocQuarters.slice().reverse().map((row) => <div className="quarter-card" key={row.period}><div><b>{row.period}</b><span className="status actual">ACTUAL</span></div><dl><dt>Brent</dt><dd>US${row.brent}</dd><dt>產量</dt><dd>{row.production} mmboe</dd><dt>實現油價</dt><dd>US${row.realizedOil}</dd><dt>扣非盈利</dt><dd>RMB {row.recurring}bn</dd></dl></div>)}</div></section>;
}

function PeerModel({ companyId, oil }: { companyId: CompanyId; oil: number }) {
  const company = companies.find((item) => item.id === companyId)!;
  const data = company.scenario.map((row) => ({ ...row, dividend: row.eps * company.payout }));
  return <section className="panel mt-4 p-5 sm:p-6"><div className="mb-5"><p className="eyebrow">MODEL · ASSUMPTION</p><h2 className="mt-1 text-xl font-semibold">{company.shortName} 盈利情景曲線</h2></div><div className="h-[320px]"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}><defs><linearGradient id={`fill-${companyId}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#67e8f9" stopOpacity={.35}/><stop offset="100%" stopColor="#67e8f9" stopOpacity={.02}/></linearGradient></defs><CartesianGrid vertical={false} stroke="rgba(255,255,255,.08)"/><XAxis dataKey="oil" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }} unit="$"/><YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }}/><Tooltip contentStyle={{ background: "#0b1722", border: "1px solid rgba(255,255,255,.12)", borderRadius: 12 }}/><Area type="monotone" dataKey="eps" name="EPS" stroke="#67e8f9" strokeWidth={2.5} fill={`url(#fill-${companyId})`}/></AreaChart></ResponsiveContainer></div><div className="mt-4 grid gap-2 sm:grid-cols-4"><ScenarioMetric label="選定油價" value={`US$${oil}`}/><ScenarioMetric label="經常 EPS" value={fmt(interpolateScenario(company, oil).eps, 2)}/><ScenarioMetric label="派息能力" value={fmt(interpolateScenario(company, oil).eps * company.payout, 2)}/><ScenarioMetric label="核心基準" value={company.benchmark}/></div></section>;
}
