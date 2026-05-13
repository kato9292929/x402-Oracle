import { NextRequest, NextResponse } from "next/server";
import { withPayment } from "@/lib/x402";
import { getPriceFeed, getSupportedCities } from "@/lib/data/realestate";

const SUPPORTED_COUNTRIES = ["JP", "SG", "HK", "AU", "KR"];
const PRICE = "10000"; // $0.01 in USDC micro-units (6 decimals)

async function handler(
  req: NextRequest,
  ctx: { params: { country: string; city: string } }
): Promise<NextResponse> {
  const { country, city } = ctx.params;
  const countryUpper = country.toUpperCase();

  if (!SUPPORTED_COUNTRIES.includes(countryUpper)) {
    return NextResponse.json(
      {
        error: "Unsupported country",
        supported: SUPPORTED_COUNTRIES,
      },
      { status: 400 }
    );
  }

  const feed = getPriceFeed(country, city);

  if (!feed) {
    const supported = getSupportedCities(country);
    return NextResponse.json(
      {
        error: "City not found",
        country: countryUpper,
        supported_cities: supported,
      },
      { status: 404 }
    );
  }

  return NextResponse.json(feed);
}

export const GET = withPayment(
  handler as Parameters<typeof withPayment>[0],
  PRICE,
  "APAC Real Estate Price Feed — Chainlink-compatible oracle data"
);

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-PAYMENT, Authorization",
      "Access-Control-Expose-Headers": "X-PAYMENT-RESPONSE",
    },
  });
}
