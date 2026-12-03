export type CompanyId = "cnooc" | "pbr" | "cop" | "oxy";

export type Company = {
  id: CompanyId;
  ticker: string;
  name: string;
  shortName: string;
  route: string;
  currency: string;
  benchmark: string;
  price: number;
  priceCurrency: string;
  priceAsOf: string;
  marketCap: string;
  pe: string;
  balance: string;
  production: string;
  latestActual: { label: string; value: string }[];
  thesis: string;
  advantage: string;
  risk: string;
  catalyst: string;
  payout: number;
  scenario: { oil: number; earnings: number; eps: number }[];
  sources: { label: string; url: string }[];
};

export const companies: Company[] = [
  {
    id: "cnooc",
    ticker: "0883.HK",
    name: "中國海洋石油",
    shortName: "CNOOC",
    route: "低成本純上游",
    currency: "RMB bn",
    benchmark: "Brent",
    price: 24.68,
    priceCurrency: "HK$",
    priceAsOf: "備用報價 · 2026-09-05",
    marketCap: "HK$1.17tn",
    pe: "6.96× @ Brent 80",
    balance: "淨現金；四者最強",
    production: "398.7 mmboe · 2026H1",
    latestActual: [
      { label: "2026Q2 產量", value: "193.6 mmboe" },
      { label: "實現油價", value: "US$95.48/bbl" },
      { label: "扣非盈利", value: "RMB 46.7bn" },
      { label: "資料狀態", value: "Actual / Derived" },
    ],
    thesis: "成本曲線、資產年期與資產負債表最佳；油價上升直接轉化為盈利及派息。",
    advantage: "中國海上牌照與低成本長壽命資產，壟斷性最清晰。",
    risk: "特別油收益金、海外項目執行、油價回落及人民幣換算。",
    catalyst: "產量指引上修、新項目投產、派息政策提升。",
    payout: 0.45,
    scenario: [
      { oil: 60, earnings: 95.8, eps: 2.01 },
      { oil: 70, earnings: 122.0, eps: 2.56 },
      { oil: 80, earnings: 144.2, eps: 3.03 },
      { oil: 90, earnings: 163.8, eps: 3.44 },
      { oil: 100, earnings: 182.3, eps: 3.83 },
      { oil: 110, earnings: 200.7, eps: 4.22 },
      { oil: 120, earnings: 219.2, eps: 4.61 },
    ],
    sources: [
      { label: "CNOOC 業績及公告", url: "https://www.cnoocltd.com/english/investor/" },
      { label: "HKEX 0883 公告", url: "https://www1.hkexnews.hk/search/titlesearch.xhtml?lang=en" },
    ],
  },
  {
    id: "pbr",
    ticker: "PBR",
    name: "Petrobras",
    shortName: "PBR",
    route: "前鹽上游＋煉化",
    currency: "US$ bn",
    benchmark: "Brent + BRL/USD",
    price: 21.77,
    priceCurrency: "US$",
    priceAsOf: "市場報價 · 2026-09-15 UTC",
    marketCap: "≈US$140.3bn · ADR口徑",
    pe: "6.24× @ Brent 80",
    balance: "淨負債 US$60.4bn · 2026Q2",
    production: "3.336 mmboed · 2026Q2",
    latestActual: [
      { label: "2026Q2 產量", value: "3.336 mmboed" },
      { label: "經常淨利", value: "US$11.073bn" },
      { label: "CFO / Capex", value: "US$12.250bn / 5.299bn" },
      { label: "總／淨債務", value: "US$70.806bn / 60.388bn" },
    ],
    thesis: "前鹽資源回報極高，但估值必須同時折讓政府干預、煉油定價與巴西稅制。",
    advantage: "巴西前鹽規模、單井產能與資源壽命形成全球級成本優勢。",
    risk: "燃油定價、資本開支、特別股息政策與 BRL 波動。",
    catalyst: "Búzios 增產、煉油利用率改善、普通／特別股息。",
    payout: 0.45,
    scenario: [
      { oil: 60, earnings: 16.5, eps: 2.56 },
      { oil: 70, earnings: 19.5, eps: 3.03 },
      { oil: 80, earnings: 22.5, eps: 3.49 },
      { oil: 90, earnings: 25.5, eps: 3.96 },
      { oil: 100, earnings: 28.5, eps: 4.42 },
      { oil: 110, earnings: 31.5, eps: 4.89 },
      { oil: 120, earnings: 34.5, eps: 5.35 },
    ],
    sources: [
      { label: "Petrobras Results Center", url: "https://www.investidorpetrobras.com.br/en/results-and-notices/results-center/" },
      { label: "Petrobras 2026Q2 業績", url: "https://api.mziq.com/mzfilemanager/v2/d/25fdf098-34f5-4608-b7fa-17d60b2de47d/ea4d6469-a3ba-2935-ac1b-fba35199e45d?origin=2" },
      { label: "SEC Petrobras filings", url: "https://www.sec.gov/edgar/browse/?CIK=1119639&owner=exclude" },
    ],
  },
  {
    id: "cop",
    ticker: "COP",
    name: "ConocoPhillips",
    shortName: "COP",
    route: "全球純上游",
    currency: "US$ bn",
    benchmark: "WTI / Brent / Henry Hub",
    price: 141.22,
    priceCurrency: "US$",
    priceAsOf: "市場報價 · 2026-09-15 UTC",
    marketCap: "US$171.5bn",
    pe: "18.66× · 市場口徑",
    balance: "淨債務 US$15.6bn* · 2026Q2",
    production: "2.248 mmboed · 2026Q2",
    latestActual: [
      { label: "2026Q2 產量", value: "2.248 mmboed" },
      { label: "實現價", value: "US$62.33/boe" },
      { label: "調整盈利", value: "US$3.951bn" },
      { label: "CFO / Capex", value: "US$7.176bn / 3.024bn" },
    ],
    thesis: "資產分散及頁岩庫存質素佳，但當前倍數已反映較高執行質素。",
    advantage: "大型頁岩庫存、全球 LNG 曝險及嚴格資本分配框架。",
    risk: "收購整合、Lower 48 遞減率、天然氣折價與倍數收縮。",
    catalyst: "協同效益、處置降債、LNG 項目及回購。",
    payout: 0.40,
    scenario: [
      { oil: 60, earnings: 6.6, eps: 5.4 },
      { oil: 70, earnings: 8.5, eps: 7.0 },
      { oil: 80, earnings: 10.4, eps: 8.6 },
      { oil: 90, earnings: 12.2, eps: 10.1 },
      { oil: 100, earnings: 13.9, eps: 11.5 },
      { oil: 110, earnings: 15.5, eps: 12.8 },
      { oil: 120, earnings: 17.0, eps: 14.0 },
    ],
    sources: [
      { label: "ConocoPhillips Results", url: "https://www.conocophillips.com/investor-relations/" },
      { label: "COP 2026Q2 補充資料", url: "https://www.sec.gov/Archives/edgar/data/1163165/000116316526000030/cop-20260806x8kexx992.htm" },
      { label: "SEC COP filings", url: "https://www.sec.gov/edgar/browse/?CIK=1163165&owner=exclude" },
    ],
  },
  {
    id: "oxy",
    ticker: "OXY",
    name: "Occidental Petroleum",
    shortName: "OXY",
    route: "Permian＋化工／中游",
    currency: "US$ bn",
    benchmark: "WTI / Brent / Henry Hub",
    price: 63.52,
    priceCurrency: "US$",
    priceAsOf: "市場報價 · 2026-09-15 UTC",
    marketCap: "US$63.5bn",
    pe: "9.83× · 市場口徑",
    balance: "淨負債 US$10.5bn* · 2026Q2",
    production: "1.433 mmboed · 2026Q2",
    latestActual: [
      { label: "2026Q2 產量", value: "1.433 mmboed" },
      { label: "實現油價", value: "US$96.78/bbl" },
      { label: "調整盈利／EPS", value: "US$2.4bn / 2.40" },
      { label: "CFO / Capex", value: "US$5.1bn / 1.6bn" },
    ],
    thesis: "油價槓桿與 Permian 資產具吸引力，但債務與公司行動令普通股風險高於同業。",
    advantage: "Permian 規模、CO₂-EOR 經驗及資產營運整合能力。",
    risk: "債務、收購整合、負天然氣價格及資產出售執行。",
    catalyst: "資產出售、債務贖回、回購恢復與 Permian 協同。",
    payout: 0.25,
    scenario: [
      { oil: 60, earnings: 2.4, eps: 2.3 },
      { oil: 70, earnings: 4.0, eps: 3.9 },
      { oil: 80, earnings: 5.5, eps: 5.4 },
      { oil: 90, earnings: 7.0, eps: 6.8 },
      { oil: 100, earnings: 8.4, eps: 8.1 },
      { oil: 110, earnings: 9.7, eps: 9.4 },
      { oil: 120, earnings: 11.0, eps: 10.6 },
    ],
    sources: [
      { label: "Occidental Results", url: "https://www.oxy.com/investors/" },
      { label: "OXY 2026Q2 業績", url: "https://www.sec.gov/Archives/edgar/data/797468/000162828026053377/oxyex9916-30x26earningsrel.htm" },
      { label: "OXY 2026Q2 10-Q", url: "https://www.sec.gov/Archives/edgar/data/797468/000162828026053388/oxy-20260630.htm" },
      { label: "SEC OXY filings", url: "https://www.sec.gov/edgar/browse/?CIK=797468&owner=exclude" },
    ],
  },
];

export const cnoocQuarters = [
  ["2022Q1",97.9,151.0,97.47,34.0],["2022Q2",111.8,153.8,110.16,36.9],
  ["2022Q3",97.8,156.8,95.80,36.4],["2022Q4",88.6,162.2,83.54,33.0],
  ["2023Q1",82.2,163.9,74.17,31.5],["2023Q2",77.7,167.9,72.99,30.9],
  ["2023Q3",86.0,167.8,83.20,33.4],["2023Q4",82.9,178.4,81.37,29.5],
  ["2024Q1",81.8,180.1,78.75,39.5],["2024Q2",85.0,182.5,81.87,39.7],
  ["2024Q3",78.7,179.6,76.41,36.7],["2024Q4",74.2,184.6,70.03,17.5],
  ["2025Q1",75.0,188.8,72.65,37.0],["2025Q2",66.7,195.8,65.77,32.3],
  ["2025Q3",68.2,193.7,66.62,31.6],["2025Q4",63.1,199.0,61.22,19.5],
  ["2026Q1",78.4,205.1,75.92,39.0],["2026Q2",96.7,193.6,95.48,46.7],
].map(([period, brent, production, realizedOil, recurring]) => ({
  period: String(period), brent: Number(brent), production: Number(production),
  realizedOil: Number(realizedOil), recurring: Number(recurring),
}));

export function interpolateScenario(company: Company, oil: number) {
  const sorted = company.scenario;
  const lower = [...sorted].reverse().find((row) => row.oil <= oil) ?? sorted[0];
  const upper = sorted.find((row) => row.oil >= oil) ?? sorted[sorted.length - 1];
  if (lower.oil === upper.oil) return lower;
  const weight = (oil - lower.oil) / (upper.oil - lower.oil);
  return {
    oil,
    earnings: lower.earnings + (upper.earnings - lower.earnings) * weight,
    eps: lower.eps + (upper.eps - lower.eps) * weight,
  };
}
