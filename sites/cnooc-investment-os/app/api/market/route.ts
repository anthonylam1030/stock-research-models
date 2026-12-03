import { NextResponse } from "next/server";

export const runtime = "edge";
type YahooChart = { chart?: { result?: Array<{ meta?: { regularMarketPrice?: number; previousClose?: number; chartPreviousClose?: number; currency?: string; regularMarketTime?: number; exchangeDataDelayedBy?: number } }> } };

async function quote(symbol: string) {
  const response = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1m&range=1d`, { signal: AbortSignal.timeout(10000), headers: { "User-Agent": "Mozilla/5.0 CNOOC-Investment-OS" }, cf: { cacheTtl: 60, cacheEverything: true } } as RequestInit);
  if (!response.ok) throw new Error(`quote ${symbol} failed`);
  const data = (await response.json()) as YahooChart;
  const meta = data.chart?.result?.[0]?.meta;
  if (!meta?.regularMarketPrice || !Number.isFinite(meta.regularMarketPrice) || meta.regularMarketPrice <= 0 || !meta.regularMarketTime) throw new Error(`quote ${symbol} empty`);
  return { price: meta.regularMarketPrice, previousClose: meta.previousClose ?? meta.chartPreviousClose ?? null, currency: meta.currency ?? "", timestamp: meta.regularMarketTime, delayedByMinutes: meta.exchangeDataDelayedBy ?? null, source: "Yahoo Finance" };
}

export async function GET() {
  const results = await Promise.allSettled([quote("0883.HK"), quote("BZ=F"), quote("CNYHKD=X"), quote("600938.SS")]);
  const reference = (price: number, currency: string) => ({ price, previousClose: null, currency, timestamp: 0, source: "reference" });
  const fallback = [reference(24.68, "HKD"), reference(80, "USD"), reference(1.17, "HKD"), null];
  const quotes = results.map((result, index) => result.status === "fulfilled" ? result.value : fallback[index]);
  const live = results.slice(0, 3).every(result => result.status === "fulfilled");
  const failures = results.map((result, i) => result.status === "rejected" ? ["H股", "Brent", "匯率", "A股"][i] : null).filter(Boolean);
  return NextResponse.json({ stock: quotes[0], brent: quotes[1], fx: quotes[2], aStock: quotes[3], ahAvailable: [0, 2, 3].every(i => results[i].status === "fulfilled"), fetchedAt: new Date().toISOString(), live, ...(failures.length ? { warning: `${failures.join("、")}報價暫時無法取得；參考值不參與 A/H 計算。` } : {}) }, { headers: { "Cache-Control": "no-store" } });
}
