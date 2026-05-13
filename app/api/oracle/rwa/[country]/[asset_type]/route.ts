import { NextRequest, NextResponse } from "next/server";
import { withPayment } from "@/lib/x402";
import { getRWAValuation, getSupportedAssetTypes } from "@/lib/data/rwa";

const SUPPORTED_COUNTRIES = ["JP", "SG", "HK", "AU", "KR"];
const PRICE = "50000"; // $0.05 in USDC micro-units (6 decimals)

async function handler(
  req: NextRequest,
  ctx: { params: { country: string; asset_type: string } }
): Promise<NextResponse> {
  const { country, asset_type } = ctx.params;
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

  const valuation = getRWAValuation(country, asset_type);

  if (!valuation) {
    const supported = getSupportedAssetTypes(country);
    return NextResponse.json(
      {
        error: "Asset type not found",
        country: countryUpper,
        supported_asset_types: supported,
      },
      { status: 404 }
    );
  }

  return NextResponse.json(valuation);
}

export const GET = withPayment(
  handler as Parameters<typeof withPayment>[0],
  PRICE,
  "APAC RWA Collateral Valuation — recommended LTV, volatility, and liquidity scores"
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
