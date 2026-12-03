"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, BarChart3, Clock3, Coins, Droplets, ExternalLink, RefreshCw, WalletCards } from "lucide-react";
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Slider } from "@/components/ui/slider";
import { assumptions, latestInterimFinancials, quarterlyHistory, scenario } from "@/lib/cnooc-model";

import { ahValuation } from "@/lib/ah-valuation";

type Quote = { price: number; previousClose: number | null; currency: string; timestamp: number; source: string; delayedByMinutes?: number | null };
type MarketData = { aStock: Quote | null; ahAvailable?: boolean; stock: Quote; brent: Quote; fx: Quote; fetchedAt: string; live: boolean; warning?: string };
const FALLBACK: MarketData = { aStock: null, stock: { price: 24.68, previousClose: 25.02, currency: "HKD", timestamp: 0, source: "reference" }, brent: { price: 80, previousClose: null, currency: "USD", timestamp: 0, source: "reference" }, fx: { price: 1.17, previousClose: null, currency: "HKD", timestamp: 0, source: "reference" }, fetchedAt: "", live: false };
const fmt0 = (v: number) => Math.round(v).toLocaleString("en-US");
const fmt1 = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmt2 = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const displayedQuarterlyHistory = quarterlyHistory.filter((record) => record.period >= "2022Q1");
const clampOilScenario = (value: number) => Math.max(60, Math.min(120, value));

function Change({ value }: { value: number | null }) { if (value === null || !Number.isFinite(value)) return null; const up = value >= 0; return <span className={`inline-flex items-center gap-1 text-sm font-semibold ${up ? "text-emerald-700" : "text-rose-700"}`}>{up ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}{Math.abs(value).toFixed(2)}%</span>; }

export default function Home() {
  const [market, setMarket] = useState(FALLBACK);
  const [brent, setBrent] = useState(80);
  const [loading, setLoading] = useState(true);
  const [manual, setManual] = useState(false);
  const refresh = useCallback(async () => { setLoading(true); try { const response = await fetch("/api/market", { cache: "no-store" }); if (!response.ok) throw new Error(); const next = await response.json() as MarketData; setMarket(next); if (!manual) setBrent(clampOilScenario(Math.round(next.brent.price))); } catch { setMarket(x => ({ ...x, live: false, ahAvailable: false, warning: "即時報價暫時無法連線，現正顯示最近參考值。" })); } finally { setLoading(false); } }, [manual]);
  useEffect(() => { const first = window.setTimeout(refresh, 0); const timer = window.setInterval(refresh, 300000); return () => { window.clearTimeout(first); window.clearInterval(timer); }; }, [refresh]);
  const m = useMemo(() => scenario(brent, market.stock.price, market.fx.price), [brent, market]);
  const stockChange = market.stock.previousClose ? (market.stock.price / market.stock.previousClose - 1) * 100 : null;
  const ah = market.ahAvailable && market.aStock?.timestamp && market.stock.timestamp && market.fx.timestamp ? ahValuation(market.aStock.price, market.stock.price, market.fx.price) : null;
  const quoteTime = (q: Quote | null) => q?.timestamp ? new Intl.DateTimeFormat("zh-HK", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Hong_Kong" }).format(new Date(q.timestamp * 1000)) : "未取得報價";
  const brentChange = market.brent.previousClose ? (market.brent.price / market.brent.previousClose - 1) * 100 : null;
  const updated = market.fetchedAt ? new Intl.DateTimeFormat("zh-HK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Hong_Kong" }).format(new Date(market.fetchedAt)) : "等待即時報價";
  const setOilScenario = (v: number) => { setManual(true); setBrent(clampOilScenario(v)); };
  const productionPer10k = assumptions.annualProductionMmboe * 1e6 * 10000 / (assumptions.sharesBn * 1e9);
  const interimDividendTotalHkdBn = latestInterimFinancials.interimDividendHkd * assumptions.sharesBn;
  const interimDividendToFcfPct = interimDividendTotalHkdBn / (latestInterimFinancials.freeCashFlowRmbBn * market.fx.price) * 100;
  // H-share valuation basis: value all shares at the H-share price, rather
  // than mixing A/H market capitalisations. Annualisation is H1 actual × 2.
  const enterpriseValueHkdBn = market.stock.price * latestInterimFinancials.sharesBn - latestInterimFinancials.coreNetCashRmbBn * market.fx.price;
  const annualisedFcfHkdBn = latestInterimFinancials.freeCashFlowRmbBn * 2 * market.fx.price;
  const evToFcf = annualisedFcfHkdBn > 0 && Number.isFinite(enterpriseValueHkdBn) ? enterpriseValueHkdBn / annualisedFcfHkdBn : null;

  return <main className="min-h-screen bg-background text-foreground">
    <div className="border-b border-border bg-slate-950 text-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8"><div className="flex items-center gap-3"><img src="/oil-research-logo.svg" alt="油滴與鑽油塔標誌" width={40} height={40} className="size-10 shrink-0" /><div><div className="font-semibold">CNOOC Research</div><div className="text-xs text-slate-400">0883.HK</div></div></div><button onClick={refresh} disabled={loading} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-700 px-3 text-sm"><RefreshCw size={16} className={loading ? "animate-spin" : ""} /><span className="hidden sm:inline">更新報價</span></button></div></div>
    <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8 lg:py-4">
      <section className="quotes-overview grid gap-2 sm:grid-cols-2">
        <MarketCard label="中海油 H 股 · 00883" badge="LATEST QUOTE" main={<>HK$ <b>{fmt2(market.stock.price)}</b></>} note={<>前收 HK${market.stock.previousClose ? fmt2(market.stock.previousClose) : "—"} · {quoteTime(market.stock)}</>} change={<Change value={stockChange} />} />
        <MarketCard label="Brent" badge="LATEST QUOTE" main={<>US$ <b>{fmt2(market.brent.price)}</b> <small>/bbl</small></>} note={<>前收 US${market.brent.previousClose ? fmt2(market.brent.previousClose) : "—"}</>} change={<Change value={brentChange} />} />
      </section>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span className={`size-2 rounded-full ${market.live ? "bg-emerald-500" : "bg-amber-500"}`} /><span>{market.live ? "市場資料已連線" : "參考資料模式"}</span><span className="inline-flex items-center gap-1"><Clock3 size={13} />香港時間 {updated}</span>{market.warning && <span className="text-amber-700">{market.warning}</span>}</div>

      <section className="ah-overview mt-3 overflow-hidden rounded-2xl border border-border bg-card shadow-sm" aria-label="A/H折讓參考計算">
        <div className="flex items-center gap-3 border-b border-border"><span className="eyebrow shrink-0">A/H 折讓</span><h2 className="whitespace-nowrap font-bold">平均折讓 38.63%</h2></div>
        <div className="grid grid-cols-2 gap-2 p-3">
          <SmallMetric label="H 股參考價" value={ah ? `HK$${fmt2(ah.referenceHkd)}` : "—"} />
          <SmallMetric label={ah && ah.discountToReferencePct < 0 ? "H 股較參考價溢價" : "H 股較參考價折價"} value={ah ? `${fmt2(Math.abs(ah.discountToReferencePct))}%` : "—"} />
        </div>
      </section>

      <section className="mt-3">
        <div className="rounded-2xl border border-border bg-card p-3 shadow-sm sm:p-4"><div className="flex items-center justify-between gap-3"><div><p className="eyebrow">油價情境</p><h1 className="text-xl font-bold sm:text-2xl">Brent US${brent}</h1></div><button onClick={() => { setManual(false); setBrent(clampOilScenario(Math.round(market.brent.price))); }} className="min-h-11 shrink-0 rounded-xl bg-slate-950 px-3 text-sm font-semibold text-white">最新 Brent</button></div><div className="mt-3 px-1"><Slider min={60} max={120} step={1} value={[brent]} onValueChange={v => setOilScenario(v[0])} /><div className="mt-1 flex justify-between text-xs text-muted-foreground"><span>US$60</span><span>US$120</span></div></div><div className="mt-2 grid grid-cols-7 gap-1">{[60,70,80,90,100,110,120].map(v => <button key={v} onClick={() => setOilScenario(v)} className={`min-h-11 min-w-0 rounded-lg border px-1 text-xs font-semibold sm:text-sm ${brent === v ? "border-cyan-600 bg-cyan-50 text-cyan-900" : "border-border"}`}>${v}</button>)}</div></div>
      </section>

      <section className="shareholder-overview mt-3"><div className="mb-2 flex items-end justify-between"><div><p className="eyebrow">每 10,000 股</p><h2 className="text-xl font-bold">股東權益</h2></div><Activity className="text-cyan-700" /></div><div className="grid grid-cols-2 gap-2 xl:grid-cols-4"><MetricCard icon={<BarChart3 size={19} />} label="每日盈利" main={`HK$ ${fmt1(m.dailyProfitHkd)}`} sub={`≈ RMB ${fmt1(m.dailyProfitRmb)}`} accent /><MetricCard icon={<WalletCards size={19} />} label="每日派息" main={`HK$ ${fmt1(m.dailyDividendHkd)}`} accent /><MetricCard icon={<Coins size={19} />} label="年度盈利" main={`HK$ ${fmt0(m.annualProfitHkd)}`} sub={`≈ RMB ${fmt0(m.annualProfitRmb)}`} /><MetricCard icon={<Droplets size={19} />} label="年產量" main={`${productionPer10k.toFixed(1)} boe`} /></div></section>
      <section className="valuation-overview mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4"><SmallMetric label="EPS" value={`HK$${m.epsHkd.toFixed(2)}`} note={`RMB ${m.epsRmb.toFixed(2)}`} /><SmallMetric label="市盈率" value={`${m.pe.toFixed(2)}×`} /><SmallMetric label="股息率" value={`${m.dividendYield.toFixed(1)}%`} /><SmallMetric label="EV／FCF" value={evToFcf !== null ? `${fmt2(evToFcf)}×` : "—"} note="H 股口徑 · 2026H1 FCF × 2" /></section>

      <section className="mt-8 overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        <Header eyebrow="最新中期報告" title="2026H1 現金流、淨現金與派息" note="2026年9月8日更新。" />
        <div className="interim-metrics grid grid-cols-2 gap-2 p-3">
          <MetricCard icon={<Activity size={19} />} label="營運現金流" main={`HK$ ${fmt1(latestInterimFinancials.operatingCashFlowRmbBn * market.fx.price)}bn`} sub={`每股 HK$ ${fmt2(latestInterimFinancials.operatingCashFlowPerShareRmb * market.fx.price)}`} />
          <MetricCard icon={<WalletCards size={19} />} label="自由現金流" main={`HK$ ${fmt1(latestInterimFinancials.freeCashFlowRmbBn * market.fx.price)}bn`} sub={`每股 HK$ ${fmt2(latestInterimFinancials.freeCashFlowPerShareRmb * market.fx.price)}`} accent />
          <MetricCard icon={<Coins size={19} />} label="淨現金" main={`HK$ ${fmt1(latestInterimFinancials.coreNetCashRmbBn * market.fx.price)}bn`} sub={`每股 HK$ ${fmt2(latestInterimFinancials.coreNetCashPerShareRmb * market.fx.price)}`} />
          <MetricCard icon={<WalletCards size={19} />} label="中期股息" main={`HK$ ${latestInterimFinancials.interimDividendHkd.toFixed(2)}`} sub={`總額 HK$${fmt1(interimDividendTotalHkdBn)}bn · 佔自由現金流 ${fmt1(interimDividendToFcfPct)}%`} accent />
        </div>
        <div className="grid border-t border-border lg:grid-cols-[1.15fr_.85fr]">
          <div className="overflow-x-auto p-5 sm:p-6">
            <table className="w-full min-w-[620px] border-collapse text-sm"><thead className="bg-slate-50 text-xs text-muted-foreground"><tr><th>財務資料</th><th className="text-right">2026H1</th><th>口徑</th></tr></thead><tbody>{[
              ["營運現金流",`RMB ${fmt1(latestInterimFinancials.operatingCashFlowRmbBn)}bn`,"現金流量表"],
              ["現金資本支出",`RMB ${fmt1(latestInterimFinancials.cashCapexRmbBn)}bn`,"用於自由現金流計算"],
              ["管理層披露資本支出",`RMB ${fmt1(latestInterimFinancials.managementCapexRmbBn)}bn`,"投資完成額，與現金支付存在時點差"],
              ["投資現金流",`RMB (${fmt1(Math.abs(latestInterimFinancials.investingCashFlowRmbBn))})bn`,"包括定期存款及金融資產變動"],
              ["銀行及其他借款",`RMB ${fmt1(latestInterimFinancials.borrowingsRmbBn)}bn`,"流動及非流動借款"],
              ["租賃負債",`RMB ${fmt1(latestInterimFinancials.leasesRmbBn)}bn`,"計入有息負債"],
              ["資本負債率",`${latestInterimFinancials.gearingPct.toFixed(1)}%`,"公司披露口徑"],
            ].map(([label,value,note])=><tr key={label} className="border-t border-border"><td className="font-semibold">{label}</td><td className="text-right tabular-nums">{value}</td><td className="text-muted-foreground">{note}</td></tr>)}</tbody></table>
          </div>
          <div className="bg-slate-950 p-5 text-white sm:p-6">
            <p className="eyebrow text-cyan-300">投資分析</p>
            <div className="mt-4 space-y-3 text-sm leading-6 text-slate-300">
              <p><b className="text-white">盈利質素強：</b>營運現金流是扣非盈利的 {latestInterimFinancials.cashConversion.toFixed(2)} 倍，盈利有充足現金支持。</p>
              <p><b className="text-white">再投資後仍有餘力：</b>營運現金流為現金資本支出的 {latestInterimFinancials.operatingCashFlowToCashCapex.toFixed(2)} 倍，現金口徑自由現金流達 RMB {fmt1(latestInterimFinancials.freeCashFlowRmbBn)}bn。</p>
              <p><b className="text-white">資產負債表具防守力：</b>淨現金約 RMB {fmt1(latestInterimFinancials.coreNetCashRmbBn)}bn；計算已扣除借款及租賃，並排除結構性存款。</p>
            </div>
            <a href={latestInterimFinancials.source} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-cyan-300 hover:underline">查看官方中期報告<ExternalLink size={13}/></a>
          </div>
        </div>
      </section>

      <section className="mt-8 overflow-hidden rounded-3xl border border-border bg-card shadow-sm"><Header title="2026H1 盈利計算橋" /><div className="grid gap-5 p-5 lg:grid-cols-[1.25fr_.75fr]"><div className="overflow-x-auto"><table className="w-full min-w-[620px] border-collapse text-sm"><thead className="bg-slate-50 text-xs text-muted-foreground"><tr><th>步驟</th><th className="text-right">收入／（開支）</th><th>會計含義</th></tr></thead><tbody>{[
        ["油氣銷售",206.086,"上游原油及天然氣銷售"],["市場銷售及其他收入",36.574,"市場銷售 31.456＋其他 5.118"],["總收入",242.660,"損益表收入"],["營運開支",-19.572,"油氣田日常營運"],["勘探開支",-7.855,"未資本化勘探活動"],["折舊、耗竭及攤銷",-42.385,"油氣資產按產量耗竭"],["其他營業支出",-22.414,"其餘公司披露營業支出合計"],["購油、行政及其他開支",-37.698,"購油 27.056＋其餘披露開支"],["營業利潤",112.736,"總收入減全部營業開支"],["財務、匯兌、投資及聯營合計",0.777,"營業利潤以下項目淨額"],["稅前利潤",113.513,"營業利潤＋營業外淨額"],["所得稅",-27.644,"實際稅率約 24.4%"],["期內利潤",85.869,"稅後盈利"],["非控股權益",-0.051,"歸屬少數股東"],["歸母盈利",85.818,"普通股股東報告盈利"],["非經常性項目",-0.085,"報告盈利轉為扣非盈利"],["扣非盈利",85.733,"敏感度模型的盈利目標"],
      ].map(([label,value,note])=><tr key={String(label)} className="border-t border-border"><td className={`font-semibold ${label==="扣非盈利"?"text-cyan-800":""}`}>{label}</td><td className="text-right tabular-nums">{Number(value)>=0?"":"("}{Math.abs(Number(value)).toFixed(3)}{Number(value)>=0?"":")"}</td><td className="text-muted-foreground">{note}</td></tr>)}</tbody></table></div><div className="rounded-2xl bg-slate-950 p-5 text-white"><p className="eyebrow text-cyan-300">計算次序</p><div className="mt-4 space-y-3 text-sm leading-6 text-slate-300"><p><b className="text-white">第一層：</b>產量 × 實現油氣價格形成油氣銷售。</p><p><b className="text-white">第二層：</b>扣除營運、勘探、耗竭折舊及其他營業開支，得到營業利潤。</p><p><b className="text-white">第三層：</b>加入財務、匯兌、投資和聯營損益，再扣所得稅及非控股權益。</p><p><b className="text-white">第四層：</b>剔除非經常項目，得到 RMB 85.733bn 扣非盈利。</p></div></div></div></section>

      <section className="mt-8 overflow-hidden rounded-3xl border border-border bg-card shadow-sm"><Header eyebrow="盈利敏感度" title="Brent US$60–120 · 每 US$10" /><div className="overflow-x-auto"><table className="w-full min-w-[1080px] border-collapse text-sm"><thead className="bg-slate-50 text-xs text-muted-foreground"><tr><th>Brent</th><th className="text-right">實現油價</th><th className="text-right">油氣銷售</th><th className="text-right">營業利潤</th><th className="text-right">稅前利潤</th><th className="text-right">所得稅</th><th className="text-right">扣非盈利</th><th className="text-right">扣非 EPS</th><th className="text-right">每日盈利 HKD</th><th className="text-right">每日派息 HKD</th></tr></thead><tbody>{[60,70,80,90,100,110,120].map(v => { const row = scenario(v, market.stock.price, market.fx.price); return <tr key={v} onClick={() => setOilScenario(v)} className={`cursor-pointer border-t border-border hover:bg-cyan-50/60 ${brent === v ? "bg-cyan-50" : ""}`}><td className="font-bold">US${v}{(v===60||v>=110)&&<span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">外推</span>}</td><td className="text-right">US${row.realizedOil.toFixed(2)}/bbl</td><td className="text-right">RMB {row.salesRmbBn.toFixed(1)}bn</td><td className="text-right">RMB {row.operatingProfitRmbBn.toFixed(1)}bn</td><td className="text-right">RMB {row.profitBeforeTaxRmbBn.toFixed(1)}bn</td><td className="text-right">RMB {row.incomeTaxRmbBn.toFixed(1)}bn</td><td className="text-right font-semibold">RMB {row.adjustedProfitRmbBn.toFixed(1)}bn</td><td className="text-right">RMB {row.epsRmb.toFixed(2)}</td><td className="text-right font-semibold text-cyan-800">HK$ {fmt1(row.dailyProfitHkd)}</td><td className="text-right">HK$ {fmt1(row.dailyDividendHkd)}</td></tr>; })}</tbody></table></div></section>

      <section className="mt-8 overflow-hidden rounded-3xl border border-border bg-card shadow-sm" aria-label="2022Q1至最新季度扣非盈利與Brent原油價格圖表">
        <Header eyebrow="季度盈利走勢" title="2022Q1–最新 · 扣非盈利對標Brent原油" note="柱狀為季度扣非盈利（左軸），折線為季度平均Brent（右軸）。" />
        <div className="overflow-x-auto px-3 py-5 sm:px-5">
          <div className="h-[390px] min-w-[1100px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={1100} minHeight={390}>
              <ComposedChart data={displayedQuarterlyHistory.map(r => ({ period:r.period, profit:r.adjustedProfitRmbBn, brent:r.brent }))} margin={{ top:10, right:22, bottom:8, left:8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe4ea" vertical={false} />
                <XAxis dataKey="period" tick={{ fontSize:12, fill:"#52606d" }} interval={0} angle={-35} textAnchor="end" height={62} />
                <YAxis yAxisId="profit" orientation="left" tick={{ fontSize:12, fill:"#52606d" }} label={{ value:"扣非盈利（RMB bn）", angle:-90, position:"insideLeft", style:{ fill:"#52606d", fontSize:12 } }} />
                <YAxis yAxisId="brent" orientation="right" domain={[50,120]} tick={{ fontSize:12, fill:"#52606d" }} label={{ value:"Brent（US$/bbl）", angle:90, position:"insideRight", style:{ fill:"#52606d", fontSize:12 } }} />
                <Tooltip formatter={(value, name) => name === "扣非盈利" ? [`RMB ${Number(value).toFixed(1)}bn`, name] : [`US$${Number(value).toFixed(1)}/bbl`, name]} labelStyle={{ fontWeight:700 }} />
                <Bar yAxisId="profit" dataKey="profit" name="扣非盈利" fill="#0891b2" radius={[5,5,0,0]} maxBarSize={30} />
                <Line yAxisId="brent" type="monotone" dataKey="brent" name="平均Brent" stroke="#d97706" strokeWidth={3} dot={{ r:3, fill:"#d97706" }} activeDot={{ r:5 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="border-t border-border px-5 pt-5 sm:px-6">
          <h3 className="text-sm font-semibold">淨現金</h3>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">現金及一年內定期存款減有息負債（包括租賃），不包含交易性金融資產；各季直接取期末資產負債表，不作季度相減。</p>
        </div>
        <div className="overflow-x-auto px-3 py-5 sm:px-5">
          <div className="h-[250px] min-w-[1100px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={1100} minHeight={250}>
              <ComposedChart data={displayedQuarterlyHistory.map(r => ({ period:r.period, netCash:r.netCashRmbBn }))} margin={{ top:10, right:22, bottom:8, left:8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe4ea" vertical={false} />
                <XAxis dataKey="period" tick={{ fontSize:12, fill:"#52606d" }} interval={0} angle={-35} textAnchor="end" height={62} />
                <YAxis tick={{ fontSize:12, fill:"#52606d" }} label={{ value:"淨現金（RMB bn）", angle:-90, position:"insideLeft", style:{ fill:"#52606d", fontSize:12 } }} />
                <Tooltip formatter={(value) => [`RMB ${Number(value).toFixed(1)}bn`, "淨現金"]} labelStyle={{ fontWeight:700 }} />
                <Line type="monotone" dataKey="netCash" name="淨現金" stroke="#0f766e" strokeWidth={3} dot={{ r:3, fill:"#0f766e" }} activeDot={{ r:5 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="mt-8 overflow-hidden rounded-3xl border border-border bg-card shadow-sm"><Header eyebrow="官方季度資料庫" title="2022Q1–最新 · 18 個季度" /><div className="overflow-x-auto"><table className="w-full min-w-[1740px] border-collapse text-sm"><thead className="bg-slate-50 text-xs text-muted-foreground"><tr><th>季度</th><th className="text-right">平均 Brent</th><th className="text-right">總產量</th><th className="text-right">原油 / 天然氣</th><th className="text-right">實現油 / 氣價</th><th className="text-right">總收入</th><th className="text-right">油氣銷售</th><th className="text-right">報告盈利</th><th className="text-right">扣非盈利</th><th className="text-right">淨現金</th><th className="text-right">剔除項目</th><th className="text-right">全成本</th><th>來源</th></tr></thead><tbody>{displayedQuarterlyHistory.map(r => <tr key={r.period} className="border-t border-border"><td className="font-bold">{r.period}</td><td className="text-right">${r.brent.toFixed(1)}</td><td className="text-right">{r.productionMmboe.toFixed(1)} mmboe</td><td className="text-right">{r.oilMmBbl.toFixed(1)}m / {r.gasBcf.toFixed(1)}bcf</td><td className="text-right">${r.realizedOil.toFixed(2)} / ${r.realizedGas.toFixed(2)}</td><td className="text-right">RMB {r.revenueRmbBn.toFixed(1)}bn</td><td className="text-right">RMB {r.salesRmbBn.toFixed(1)}bn</td><td className="text-right">RMB {r.reportedProfitRmbBn.toFixed(1)}bn</td><td className="text-right font-semibold text-cyan-800">RMB {r.adjustedProfitRmbBn.toFixed(1)}bn</td><td className={`text-right font-semibold ${(r.netCashRmbBn ?? 0) < 0 ? "text-rose-700" : "text-teal-700"}`}>RMB {r.netCashRmbBn?.toFixed(1)}bn</td><td className="text-right">RMB {r.nonRecurringRmbBn.toFixed(3)}bn</td><td className="text-right">${r.allInCostPerBoe.toFixed(2)}/boe</td><td><a href={r.source} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-cyan-700 hover:underline">官方報告<ExternalLink size={12}/></a></td></tr>)}</tbody></table></div></section>
    </div>
  </main>;
}

function MarketCard({label,badge,main,note,change}:{label:string;badge:string;main:React.ReactNode;note?:React.ReactNode;change?:React.ReactNode}) { return <article className="market-card"><div className="flex items-center justify-between text-sm text-muted-foreground"><span>{label}</span><span className="status-pill">{badge}</span></div><div className="mt-4 flex items-end justify-between gap-3"><div className="text-lg text-muted-foreground [&_b]:text-4xl [&_b]:text-foreground [&_small]:text-sm">{main}</div>{change}</div>{note && <p className="mt-3 text-xs text-muted-foreground">{note}</p>}</article>; }
function Header({eyebrow,title,note}:{eyebrow?:string;title:string;note?:string}) { return <div className="border-b border-border px-5 py-5 sm:px-6">{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2 className={eyebrow ? "mt-1 text-xl font-bold" : "text-xl font-bold"}>{title}</h2>{note && <p className="mt-1 text-xs leading-5 text-muted-foreground">{note}</p>}</div>; }
function MetricCard({icon,label,main,sub,accent=false}:{icon:React.ReactNode;label:string;main:string;sub?:string;accent?:boolean}) { return <article className={`rounded-3xl border p-5 shadow-sm ${accent?"border-cyan-200 bg-cyan-50":"border-border bg-card"}`}><div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">{icon}{label}</div><div className="mt-4 text-2xl font-bold">{main}</div>{sub && <div className="mt-1 text-sm text-muted-foreground">{sub}</div>}</article>; }
function SmallMetric({label,value,note}:{label:string;value:string;note?:string}) { return <article className="rounded-2xl border border-border bg-card p-5"><div className="text-sm text-muted-foreground">{label}</div><div className="mt-2 text-2xl font-bold">{value}</div><div className="mt-1 text-xs text-muted-foreground">{note}</div></article>; }
