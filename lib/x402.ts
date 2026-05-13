import { NextRequest, NextResponse } from "next/server";

export interface PaymentRequirement {
  scheme: "exact";
  network: string;
  maxAmountRequired: string;
  resource: string;
  description: string;
  mimeType: string;
  payTo: string;
  maxTimeoutSeconds: number;
  asset: string;
  extra?: {
    name: string;
    version: string;
  };
}

// USDC on Base Mainnet
const USDC_BASE = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
// USDC on Solana Mainnet
const USDC_SOLANA = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

export function buildPaymentRequirement(
  price: string,
  resource: string,
  description: string
): PaymentRequirement[] {
  const walletAddress = process.env.WALLET_ADDRESS ?? "";
  const networkId = process.env.NETWORK_ID ?? "eip155:8453";

  const requirements: PaymentRequirement[] = [
    {
      scheme: "exact",
      network: networkId,
      maxAmountRequired: price,
      resource,
      description,
      mimeType: "application/json",
      payTo: walletAddress,
      maxTimeoutSeconds: 60,
      asset: USDC_BASE,
      extra: {
        name: "USDC",
        version: "1",
      },
    },
  ];

  return requirements;
}

export function build402Response(
  requirements: PaymentRequirement[],
  resource: string
): NextResponse {
  const body = {
    x402Version: 1,
    error: "Payment Required",
    accepts: requirements,
    resource,
  };

  return new NextResponse(JSON.stringify(body), {
    status: 402,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Expose-Headers": "X-PAYMENT-RESPONSE",
    },
  });
}

export function verifyPaymentHeader(req: NextRequest): boolean {
  const paymentHeader = req.headers.get("X-PAYMENT");
  // In production this calls the x402 facilitator (Base/Coinbase) to verify on-chain payment.
  // For MVP we accept any non-empty X-PAYMENT header to allow integration testing.
  return !!paymentHeader && paymentHeader.length > 0;
}

export function withPayment(
  handler: (req: NextRequest, ctx: { params: Record<string, string> }) => Promise<NextResponse>,
  price: string,
  description: string
) {
  return async (req: NextRequest, ctx: { params: Record<string, string> }): Promise<NextResponse> => {
    if (req.method === "OPTIONS") {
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

    const resource = req.url;
    const hasPayment = verifyPaymentHeader(req);

    if (!hasPayment) {
      const requirements = buildPaymentRequirement(price, resource, description);
      return build402Response(requirements, resource);
    }

    const response = await handler(req, ctx);

    // Attach settlement receipt header
    response.headers.set("X-PAYMENT-RESPONSE", JSON.stringify({ success: true }));
    response.headers.set("Access-Control-Allow-Origin", "*");
    response.headers.set(
      "Access-Control-Expose-Headers",
      "X-PAYMENT-RESPONSE, X-402-Amount, X-402-Currency"
    );

    return response;
  };
}
