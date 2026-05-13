import { NextRequest, NextResponse } from "next/server";
import { withPayment } from "@/lib/x402";
import { getCountryIndex } from "@/lib/data/index";

const SUPPORTED_COUNTRIES = ["JP", "SG", "HK", "AU", "KR"];
const PRICE = "20000"; // $0.02 in USDC micro-units (6 decimals)

async function handler(
  req: NextRequest,
  ctx: { params: { country: string } }
): Promise<NextResponse> {
  const { country } = ctx.params;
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

  const index = getCountryIndex(country);

  if (!index) {
    return NextResponse.json(
      { error: "Index data not available for this country" },
      { status: 404 }
    );
  }

  return NextResponse.json(index);
}

export const GET = withPayment(
  handler as Parameters<typeof withPayment>[0],
  PRICE,
  "APAC Real Estate Price Index — national index with MoM, YoY and 5Y CAGR"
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
