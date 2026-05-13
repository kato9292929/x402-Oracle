export interface RWAValuation {
  country: string;
  asset_type: string;
  collateral_value_usd: number;
  ltv_recommended: number;
  volatility_30d: number;
  liquidity_score: number;
  last_updated: string;
  source: string;
  source_url: string;
}

const RWA_DATA: Record<string, Omit<RWAValuation, "country" | "asset_type">> = {
  "JP-commercial_tokyo": {
    collateral_value_usd: 12500,
    ltv_recommended: 0.65,
    volatility_30d: 0.012,
    liquidity_score: 0.78,
    last_updated: "2026-05-01",
    source: "国土交通省 地価公示",
    source_url: "https://www.land.mlit.go.jp/webland/api.html",
  },
  "JP-residential_tokyo": {
    collateral_value_usd: 9800,
    ltv_recommended: 0.70,
    volatility_30d: 0.010,
    liquidity_score: 0.82,
    last_updated: "2026-05-01",
    source: "国土交通省 地価公示",
    source_url: "https://www.land.mlit.go.jp/webland/api.html",
  },
  "JP-commercial_osaka": {
    collateral_value_usd: 7200,
    ltv_recommended: 0.62,
    volatility_30d: 0.014,
    liquidity_score: 0.72,
    last_updated: "2026-05-01",
    source: "国土交通省 地価公示",
    source_url: "https://www.land.mlit.go.jp/webland/api.html",
  },
  "SG-commercial_central": {
    collateral_value_usd: 21500,
    ltv_recommended: 0.60,
    volatility_30d: 0.018,
    liquidity_score: 0.85,
    last_updated: "2026-05-01",
    source: "URA Singapore",
    source_url: "https://www.ura.gov.sg/maps/api/",
  },
  "SG-residential_central": {
    collateral_value_usd: 18200,
    ltv_recommended: 0.65,
    volatility_30d: 0.015,
    liquidity_score: 0.88,
    last_updated: "2026-05-01",
    source: "URA Singapore",
    source_url: "https://www.ura.gov.sg/maps/api/",
  },
  "HK-commercial_central": {
    collateral_value_usd: 28000,
    ltv_recommended: 0.55,
    volatility_30d: 0.025,
    liquidity_score: 0.75,
    last_updated: "2026-05-01",
    source: "RVSD Hong Kong",
    source_url: "https://www.rvd.gov.hk/en/publications/",
  },
  "HK-residential_kowloon": {
    collateral_value_usd: 20500,
    ltv_recommended: 0.58,
    volatility_30d: 0.022,
    liquidity_score: 0.72,
    last_updated: "2026-05-01",
    source: "RVSD Hong Kong",
    source_url: "https://www.rvd.gov.hk/en/publications/",
  },
  "AU-commercial_sydney": {
    collateral_value_usd: 13800,
    ltv_recommended: 0.62,
    volatility_30d: 0.016,
    liquidity_score: 0.80,
    last_updated: "2026-05-01",
    source: "ABS Housing Price Index",
    source_url: "https://www.abs.gov.au/statistics/economy/price-indexes-and-inflation/",
  },
  "AU-residential_sydney": {
    collateral_value_usd: 11200,
    ltv_recommended: 0.68,
    volatility_30d: 0.013,
    liquidity_score: 0.83,
    last_updated: "2026-05-01",
    source: "ABS Housing Price Index",
    source_url: "https://www.abs.gov.au/statistics/economy/price-indexes-and-inflation/",
  },
  "KR-commercial_seoul": {
    collateral_value_usd: 9200,
    ltv_recommended: 0.60,
    volatility_30d: 0.020,
    liquidity_score: 0.74,
    last_updated: "2026-05-01",
    source: "국토교통부 실거래가",
    source_url: "https://www.data.go.kr/",
  },
  "KR-apartment_seoul": {
    collateral_value_usd: 8500,
    ltv_recommended: 0.63,
    volatility_30d: 0.017,
    liquidity_score: 0.76,
    last_updated: "2026-05-01",
    source: "국토교통부 실거래가",
    source_url: "https://www.data.go.kr/",
  },
};

export function getRWAValuation(country: string, assetType: string): RWAValuation | null {
  const upper = country.toUpperCase();
  const key = `${upper}-${assetType}`;
  const data = RWA_DATA[key];
  if (!data) return null;

  return { country: upper, asset_type: assetType, ...data };
}

export function getSupportedAssetTypes(country: string): string[] {
  const prefix = country.toUpperCase() + "-";
  return Object.keys(RWA_DATA)
    .filter((k) => k.startsWith(prefix))
    .map((k) => k.slice(prefix.length));
}
