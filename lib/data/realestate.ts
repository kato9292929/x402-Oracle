export type Country = "JP" | "SG" | "HK" | "AU" | "KR";

export interface PriceFeed {
  feed_id: string;
  price: number;
  decimals: number;
  unit: string;
  timestamp: number;
  round_id: number;
  answer: number;
  country: Country;
  city: string;
  source: string;
  source_url: string;
  updated: string;
}

// Static seed data per city (JPY/sqm, SGD/sqm, HKD/sqm, AUD/sqm, KRW/sqm)
const CITY_DATA: Record<string, { price: number; unit: string; roundBase: number }> = {
  "JP-TOKYO":    { price: 850000,  unit: "JPY_per_sqm", roundBase: 2024120001 },
  "JP-OSAKA":    { price: 480000,  unit: "JPY_per_sqm", roundBase: 2024120002 },
  "JP-NAGOYA":   { price: 310000,  unit: "JPY_per_sqm", roundBase: 2024120003 },
  "JP-FUKUOKA":  { price: 270000,  unit: "JPY_per_sqm", roundBase: 2024120004 },
  "JP-SAPPORO":  { price: 180000,  unit: "JPY_per_sqm", roundBase: 2024120005 },
  "SG-CENTRAL":  { price: 28000,   unit: "SGD_per_sqm", roundBase: 2024120010 },
  "SG-EAST":     { price: 18500,   unit: "SGD_per_sqm", roundBase: 2024120011 },
  "SG-WEST":     { price: 16000,   unit: "SGD_per_sqm", roundBase: 2024120012 },
  "HK-CENTRAL":  { price: 220000,  unit: "HKD_per_sqm", roundBase: 2024120020 },
  "HK-KOWLOON":  { price: 160000,  unit: "HKD_per_sqm", roundBase: 2024120021 },
  "HK-NEWTERR":  { price: 110000,  unit: "HKD_per_sqm", roundBase: 2024120022 },
  "AU-SYDNEY":   { price: 18500,   unit: "AUD_per_sqm", roundBase: 2024120030 },
  "AU-MELBOURNE":{ price: 14200,   unit: "AUD_per_sqm", roundBase: 2024120031 },
  "AU-BRISBANE": { price: 11800,   unit: "AUD_per_sqm", roundBase: 2024120032 },
  "AU-PERTH":    { price: 8500,    unit: "AUD_per_sqm", roundBase: 2024120033 },
  "KR-SEOUL":    { price: 12000000,unit: "KRW_per_sqm", roundBase: 2024120040 },
  "KR-BUSAN":    { price: 5800000, unit: "KRW_per_sqm", roundBase: 2024120041 },
  "KR-INCHEON":  { price: 5200000, unit: "KRW_per_sqm", roundBase: 2024120042 },
};

const SOURCE_INFO: Record<Country, { source: string; url: string; updated: string }> = {
  JP: { source: "国土交通省 地価公示", url: "https://www.land.mlit.go.jp/webland/api.html", updated: "2026-01-01" },
  SG: { source: "URA Singapore", url: "https://www.ura.gov.sg/maps/api/", updated: "2026-03-01" },
  HK: { source: "RVSD Hong Kong", url: "https://www.rvd.gov.hk/en/publications/", updated: "2026-02-01" },
  AU: { source: "ABS Housing Price Index", url: "https://www.abs.gov.au/statistics/economy/price-indexes-and-inflation/", updated: "2026-03-01" },
  KR: { source: "국토교통부 실거래가", url: "https://www.data.go.kr/", updated: "2026-03-01" },
};

export function getPriceFeed(country: string, city: string): PriceFeed | null {
  const countryUpper = country.toUpperCase() as Country;
  const cityUpper = city.toUpperCase().replace(/-/g, "");
  const key = `${countryUpper}-${cityUpper}`;

  const data = CITY_DATA[key];
  if (!data) return null;

  const src = SOURCE_INFO[countryUpper];
  const now = Math.floor(Date.now() / 1000);

  return {
    feed_id: `APAC-RE-${countryUpper}-${cityUpper}`,
    price: data.price,
    decimals: 0,
    unit: data.unit,
    timestamp: now,
    round_id: data.roundBase,
    answer: data.price,
    country: countryUpper,
    city: city.toLowerCase(),
    source: src.source,
    source_url: src.url,
    updated: src.updated,
  };
}

export function getSupportedCities(country: string): string[] {
  const prefix = country.toUpperCase() + "-";
  return Object.keys(CITY_DATA)
    .filter((k) => k.startsWith(prefix))
    .map((k) => k.slice(prefix.length).toLowerCase());
}
