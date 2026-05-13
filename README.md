# APAC Real Estate Oracle — Powered by x402

> Chainlink / Pyth-compatible APAC real estate land price oracle via x402 micropayments

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/kato9292929/x402-oracle)

---

## Overview / 概要

**English:** This oracle provides APAC real estate land price data (Japan, Singapore, Hong Kong, Australia, Korea) in Chainlink- and Pyth-compatible formats via the x402 HTTP micropayment protocol. DeFi and RWA protocols can access on-chain property prices starting at $0.01/call, paid in USDC on Base Mainnet.

**日本語:** このオラクルは、APACの不動産地価データ（日本・シンガポール・香港・オーストラリア・韓国）をChainlink / Pyth互換形式でx402決済経由で提供します。DeFi・RWAプロトコルは$0.01/コールからBase MainnetのUSDCでオンチェーンの不動産価格を参照できます。

---

## Endpoints / エンドポイント

### 1. Price Feed (Chainlink-compatible) — $0.01/call

```
GET /api/oracle/realestate/{country}/{city}
```

Supported countries: `JP` / `SG` / `HK` / `AU` / `KR`

**Example:**
```bash
curl -H "X-PAYMENT: <token>" \
  "https://x402-oracle.vercel.app/api/oracle/realestate/JP/tokyo"
```

**Response:**
```json
{
  "feed_id": "APAC-RE-JP-TOKYO",
  "price": 850000,
  "decimals": 0,
  "unit": "JPY_per_sqm",
  "timestamp": 1746878400,
  "round_id": 2024120001,
  "answer": 850000,
  "country": "JP",
  "city": "tokyo",
  "source": "国土交通省 地価公示",
  "source_url": "https://www.land.mlit.go.jp/webland/api.html",
  "updated": "2026-01-01"
}
```

| Country | Unit | Data Source | License | Update Frequency |
|---------|------|-------------|---------|-----------------|
| JP | JPY/sqm | 国土交通省 地価公示 | CC BY 4.0 | Annual |
| SG | SGD/sqm | URA Singapore | Singapore Open Data Licence | Quarterly |
| HK | HKD/sqm | RVSD Hong Kong | HKGOAL | Monthly |
| AU | AUD/sqm | ABS Housing Price Index | CC BY 4.0 | Quarterly |
| KR | KRW/sqm | 국토교통부 실거래가 | 공공누리 Type 1 | Monthly |

---

### 2. Price Index — $0.02/call

```
GET /api/oracle/index/{country}
```

**Example:**
```bash
curl -H "X-PAYMENT: <token>" \
  "https://x402-oracle.vercel.app/api/oracle/index/JP"
```

**Response:**
```json
{
  "country": "JP",
  "index_type": "residential_land",
  "current": 112.3,
  "mom_change": "+0.3%",
  "yoy_change": "+3.2%",
  "5y_cagr": "+1.8%",
  "cities": {
    "tokyo": 124.5,
    "osaka": 108.2,
    "nagoya": 103.1
  },
  "source": "国土交通省 地価公示",
  "updated": "2026-01-01"
}
```

---

### 3. RWA Collateral Valuation — $0.05/call

```
GET /api/oracle/rwa/{country}/{asset_type}
```

**Example:**
```bash
curl -H "X-PAYMENT: <token>" \
  "https://x402-oracle.vercel.app/api/oracle/rwa/JP/commercial_tokyo"
```

**Response:**
```json
{
  "country": "JP",
  "asset_type": "commercial_tokyo",
  "collateral_value_usd": 12500,
  "ltv_recommended": 0.65,
  "volatility_30d": 0.012,
  "liquidity_score": 0.78,
  "last_updated": "2026-05-01",
  "source": "国土交通省 地価公示"
}
```

---

## Discovery / ディスカバリー

The oracle publishes a machine-readable discovery document at:

```
GET /.well-known/x402.json
```

This document lists all endpoints, pricing, data sources, and payment networks. It also triggers auto-registration with [Agentic.market Bazaar](https://agentic.market) via the `declareDiscoveryExtension` header.

---

## Integration Guide / 統合ガイド

### Chainlink External Adapter

This oracle exposes a Chainlink-compatible price feed format. To use it as an External Adapter:

```javascript
// Chainlink node job spec
const jobSpec = {
  type: "directrequest",
  schemaVersion: 1,
  name: "APAC-RE-JP-TOKYO",
  contractAddress: "<YOUR_ORACLE_CONTRACT>",
  externalJobID: "<UUID>",
  observationSource: `
    fetch [type=http method=GET url="https://x402-oracle.vercel.app/api/oracle/realestate/JP/tokyo"
      requestData=<{"x-payment": "$(decode_cbor.payment)"}>]
    parse [type=jsonparse path="answer" data="$(fetch)"]
    multiply [type=multiply input="$(parse)" times=1]
  `
};
```

The `answer` field maps directly to Chainlink's `latestAnswer()` interface. The `round_id` maps to `latestRound()`.

### Pyth Price Feed Publisher

To publish this data as a Pyth price feed:

```typescript
import { PythConnection } from "@pythnetwork/client";

// Map oracle response to Pyth price format
const oracleResponse = await fetch(
  "https://x402-oracle.vercel.app/api/oracle/realestate/JP/tokyo",
  { headers: { "X-PAYMENT": paymentToken } }
).then(r => r.json());

const pythPrice = {
  price: BigInt(oracleResponse.price),
  conf: BigInt(Math.floor(oracleResponse.price * 0.005)), // 0.5% confidence
  expo: -oracleResponse.decimals,
  publishTime: BigInt(oracleResponse.timestamp),
};
```

---

## x402 Payment Protocol / x402決済プロトコル

This API uses the [x402 HTTP payment protocol](https://x402.org). When you call a paid endpoint without a payment header, you receive:

```json
HTTP/1.1 402 Payment Required
Content-Type: application/json

{
  "x402Version": 1,
  "error": "Payment Required",
  "accepts": [{
    "scheme": "exact",
    "network": "eip155:8453",
    "maxAmountRequired": "10000",
    "asset": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    "payTo": "<WALLET_ADDRESS>"
  }]
}
```

Use the [x402-axios](https://www.npmjs.com/package/x402-axios) or [x402-fetch](https://www.npmjs.com/package/x402-fetch) client libraries to handle payment automatically:

```typescript
import axios from "axios";
import { wrapAxiosWithPayment } from "x402-axios";
import { createWalletClient, http } from "viem";
import { base } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";

const account = privateKeyToAccount(process.env.PRIVATE_KEY as `0x${string}`);
const walletClient = createWalletClient({ account, chain: base, transport: http() });

const client = wrapAxiosWithPayment(axios.create(), walletClient);

const { data } = await client.get(
  "https://x402-oracle.vercel.app/api/oracle/realestate/JP/tokyo"
);
console.log(data);
```

---

## Environment Variables / 環境変数

| Variable | Description | Required |
|----------|-------------|----------|
| `WALLET_ADDRESS` | Recipient address for USDC payments (Base + Solana) | Yes |
| `NETWORK_ID` | EIP-155 network ID (default: `eip155:8453` for Base Mainnet) | Yes |
| `URA_API_KEY` | Singapore URA API key | For live SG data |
| `KR_DATA_API_KEY` | Korea 공공데이터포털 API key | For live KR data |
| `NEXT_PUBLIC_BASE_URL` | Public URL of the deployment | For self-referencing URLs |

Copy `.env.example` to `.env.local` and fill in your values.

---

## Local Development / ローカル開発

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env.local
# Edit .env.local with your wallet address

# Start development server
npm run dev

# Open http://localhost:3000
```

---

## Deployment / デプロイ

### Vercel (Recommended)

```bash
npm i -g vercel
vercel --prod
```

Set the following environment variables in the Vercel dashboard:
- `WALLET_ADDRESS`
- `NETWORK_ID` (= `eip155:8453`)
- `URA_API_KEY` (optional)
- `KR_DATA_API_KEY` (optional)

---

## Data Sources / データソース

All data sources are free, open, and commercially licensed:

| Country | Source | URL | License | Frequency |
|---------|--------|-----|---------|-----------|
| 🇯🇵 Japan | 国土交通省 地価公示API | https://www.land.mlit.go.jp/webland/api.html | CC BY 4.0 | Annual (Jan) |
| 🇸🇬 Singapore | URA (Urban Redevelopment Authority) | https://www.ura.gov.sg/maps/api/ | Singapore Open Data Licence | Quarterly |
| 🇭🇰 Hong Kong | RVSD (差餉物業估價署) | https://www.rvd.gov.hk/en/publications/ | HKGOAL | Monthly |
| 🇦🇺 Australia | ABS Residential Property Price Index | https://www.abs.gov.au/statistics/economy/price-indexes-and-inflation/ | CC BY 4.0 | Quarterly |
| 🇰🇷 Korea | 국토교통부 실거래가 API | https://www.data.go.kr/ | 공공누리 Type 1 | Monthly |

---

## License

MIT — see [LICENSE](LICENSE)
