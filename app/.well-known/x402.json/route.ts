import { NextRequest, NextResponse } from "next/server";

const BASE_URL =
  process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : process.env.NEXT_PUBLIC_BASE_URL ?? "https://x402-oracle.vercel.app";

export async function GET(req: NextRequest) {
  const origin = req.headers.get("host")
    ? `https://${req.headers.get("host")}`
    : BASE_URL;

  const discovery = {
    x402Version: 1,
    name: "APAC Real Estate Oracle",
    description:
      "Chainlink / Pyth-compatible APAC real estate land price oracle powered by x402 micropayments",
    version: "0.1.0",
    paymentNetworks: ["eip155:8453", "solana:mainnet"],
    paymentAssets: {
      "eip155:8453": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      "solana:mainnet": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    },
    endpoints: [
      {
        path: "/api/oracle/realestate/{country}/{city}",
        method: "GET",
        price: "$0.01",
        priceUsdcMicro: "10000",
        description:
          "Chainlink-compatible price feed for APAC real estate land prices (JPY/SGD/HKD/AUD/KRW per sqm)",
        supportedCountries: ["JP", "SG", "HK", "AU", "KR"],
        exampleUrl: `${origin}/api/oracle/realestate/JP/tokyo`,
        responseFormat: "Chainlink price feed",
        dataSources: {
          JP: { name: "国土交通省 地価公示", url: "https://www.land.mlit.go.jp/webland/api.html", license: "CC BY 4.0", updateFrequency: "annual" },
          SG: { name: "URA Singapore", url: "https://www.ura.gov.sg/maps/api/", license: "Singapore Open Data Licence", updateFrequency: "quarterly" },
          HK: { name: "RVSD Hong Kong", url: "https://www.rvd.gov.hk/en/publications/", license: "HKGOAL", updateFrequency: "monthly" },
          AU: { name: "ABS Housing Price Index", url: "https://www.abs.gov.au/statistics/economy/price-indexes-and-inflation/", license: "CC BY 4.0", updateFrequency: "quarterly" },
          KR: { name: "국토교통부 실거래가", url: "https://www.data.go.kr/", license: "공공누리 Type 1", updateFrequency: "monthly" },
        },
      },
      {
        path: "/api/oracle/index/{country}",
        method: "GET",
        price: "$0.02",
        priceUsdcMicro: "20000",
        description:
          "National real estate price index with MoM, YoY, and 5-year CAGR",
        supportedCountries: ["JP", "SG", "HK", "AU", "KR"],
        exampleUrl: `${origin}/api/oracle/index/JP`,
        responseFormat: "Price index with time-series metrics",
        dataSources: {
          JP: { name: "国土交通省 地価公示", url: "https://www.land.mlit.go.jp/webland/api.html", license: "CC BY 4.0", updateFrequency: "annual" },
          SG: { name: "URA Private Residential Property Index", url: "https://www.ura.gov.sg/maps/api/", license: "Singapore Open Data Licence", updateFrequency: "quarterly" },
          HK: { name: "RVSD Property Price Index", url: "https://www.rvd.gov.hk/en/publications/", license: "HKGOAL", updateFrequency: "monthly" },
          AU: { name: "ABS Residential Property Price Index", url: "https://www.abs.gov.au/statistics/economy/price-indexes-and-inflation/", license: "CC BY 4.0", updateFrequency: "quarterly" },
          KR: { name: "국토교통부 주택가격동향조사", url: "https://www.data.go.kr/", license: "공공누리 Type 1", updateFrequency: "monthly" },
        },
      },
      {
        path: "/api/oracle/rwa/{country}/{asset_type}",
        method: "GET",
        price: "$0.05",
        priceUsdcMicro: "50000",
        description:
          "RWA collateral valuation: USD value, recommended LTV, 30-day volatility, and liquidity score",
        supportedCountries: ["JP", "SG", "HK", "AU", "KR"],
        exampleUrl: `${origin}/api/oracle/rwa/JP/commercial_tokyo`,
        responseFormat: "RWA collateral assessment",
        dataSources: {
          JP: { name: "国土交通省 地価公示", url: "https://www.land.mlit.go.jp/webland/api.html", license: "CC BY 4.0", updateFrequency: "annual" },
          SG: { name: "URA Singapore", url: "https://www.ura.gov.sg/maps/api/", license: "Singapore Open Data Licence", updateFrequency: "quarterly" },
          HK: { name: "RVSD Hong Kong", url: "https://www.rvd.gov.hk/en/publications/", license: "HKGOAL", updateFrequency: "monthly" },
          AU: { name: "ABS Housing Price Index", url: "https://www.abs.gov.au/statistics/economy/price-indexes-and-inflation/", license: "CC BY 4.0", updateFrequency: "quarterly" },
          KR: { name: "국토교통부 실거래가", url: "https://www.data.go.kr/", license: "공공누리 Type 1", updateFrequency: "monthly" },
        },
      },
    ],
    discovery: {
      standard: "x402",
      bazaar: true,
    },
  };

  // Agentic.market Bazaar self-registration declaration
  const response = NextResponse.json(discovery);
  response.headers.set(
    "X-402-Discovery-Extension",
    JSON.stringify({
      type: "declareDiscoveryExtension",
      market: "agentic.market",
      name: "APAC Real Estate Oracle",
    })
  );
  return response;
}
