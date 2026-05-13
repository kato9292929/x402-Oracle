export interface RealEstateIndex {
  country: string;
  index_type: string;
  current: number;
  mom_change: string;
  yoy_change: string;
  "5y_cagr": string;
  cities: Record<string, number>;
  source: string;
  source_url: string;
  updated: string;
}

const INDEX_DATA: Record<string, Omit<RealEstateIndex, "country">> = {
  JP: {
    index_type: "residential_land",
    current: 112.3,
    mom_change: "+0.3%",
    yoy_change: "+3.2%",
    "5y_cagr": "+1.8%",
    cities: {
      tokyo: 124.5,
      osaka: 108.2,
      nagoya: 103.1,
      fukuoka: 105.7,
      sapporo: 99.8,
    },
    source: "国土交通省 地価公示",
    source_url: "https://www.land.mlit.go.jp/webland/api.html",
    updated: "2026-01-01",
  },
  SG: {
    index_type: "private_residential",
    current: 198.4,
    mom_change: "+0.5%",
    yoy_change: "+4.1%",
    "5y_cagr": "+3.2%",
    cities: {
      central: 215.0,
      east: 192.3,
      west: 185.6,
    },
    source: "URA Singapore Private Residential Property Index",
    source_url: "https://www.ura.gov.sg/maps/api/",
    updated: "2026-03-01",
  },
  HK: {
    index_type: "residential",
    current: 325.8,
    mom_change: "-0.2%",
    yoy_change: "-2.1%",
    "5y_cagr": "-0.5%",
    cities: {
      central: 380.2,
      kowloon: 310.5,
      newterritories: 275.8,
    },
    source: "RVSD Hong Kong Property Price Index",
    source_url: "https://www.rvd.gov.hk/en/publications/",
    updated: "2026-02-01",
  },
  AU: {
    index_type: "residential_property",
    current: 142.6,
    mom_change: "+0.4%",
    yoy_change: "+5.8%",
    "5y_cagr": "+4.1%",
    cities: {
      sydney: 158.3,
      melbourne: 143.7,
      brisbane: 162.1,
      perth: 145.9,
    },
    source: "ABS Residential Property Price Index",
    source_url: "https://www.abs.gov.au/statistics/economy/price-indexes-and-inflation/",
    updated: "2026-03-01",
  },
  KR: {
    index_type: "apartment",
    current: 108.7,
    mom_change: "+0.6%",
    yoy_change: "+2.9%",
    "5y_cagr": "+2.1%",
    cities: {
      seoul: 118.4,
      busan: 104.2,
      incheon: 105.8,
    },
    source: "국토교통부 주택가격동향조사",
    source_url: "https://www.data.go.kr/",
    updated: "2026-03-01",
  },
};

export function getCountryIndex(country: string): RealEstateIndex | null {
  const upper = country.toUpperCase();
  const data = INDEX_DATA[upper];
  if (!data) return null;

  return { country: upper, ...data };
}
