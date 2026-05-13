import { Metadata } from "next";

export const dynamic = "force-dynamic";

interface EndpointInfo {
  path: string;
  price: string;
  description: string;
  exampleUrl: string;
  dataSources: Record<string, { name: string; url: string; license: string; updateFrequency: string }>;
}

interface X402Discovery {
  name: string;
  description: string;
  endpoints: EndpointInfo[];
}

const COUNTRY_META: Record<string, { flag: string; label: string; source: string; freq: string }> = {
  JP: { flag: "🇯🇵", label: "Japan", source: "国土交通省 地価公示", freq: "Annual" },
  SG: { flag: "🇸🇬", label: "Singapore", source: "URA Singapore", freq: "Quarterly" },
  HK: { flag: "🇭🇰", label: "Hong Kong", source: "RVSD Hong Kong", freq: "Monthly" },
  AU: { flag: "🇦🇺", label: "Australia", source: "ABS HPI", freq: "Quarterly" },
  KR: { flag: "🇰🇷", label: "Korea", source: "국토교통부", freq: "Monthly" },
};

async function getDiscovery(): Promise<X402Discovery | null> {
  try {
    const baseUrl =
      process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

    const res = await fetch(`${baseUrl}/.well-known/x402.json`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const discovery = await getDiscovery();

  return (
    <main className="min-h-screen bg-[#0a0a0a]">
      {/* Nav */}
      <nav className="border-b border-[#1f1f1f] bg-[#0a0a0a]/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#A8860A] flex items-center justify-center text-black text-xs font-bold">
              X
            </div>
            <span className="font-semibold text-sm tracking-wide">x402 Oracle</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-400">
            <a href="/.well-known/x402.json" target="_blank" className="hover:text-[#D4AF37] transition-colors">
              Discovery
            </a>
            <a
              href="https://github.com/kato9292929/x402-oracle"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#D4AF37] transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-24 pb-20 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(212,175,55,0.06)_0%,_transparent_60%)]" />
        <div className="max-w-6xl mx-auto relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#161616] border border-[#2A2A2A] text-xs text-gray-400 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] pulse-gold" />
            Chainlink &amp; Pyth Compatible · Base Mainnet · USDC
          </div>

          <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
            <span className="gold-text">APAC Real Estate Oracle</span>
            <br />
            <span className="text-white">Powered by x402</span>
          </h1>

          <p className="text-xl text-gray-400 max-w-2xl mb-10 leading-relaxed">
            DeFi &amp; RWA protocols can access on-chain APAC real estate land prices
            in Chainlink / Pyth-compatible format via x402 micropayments.
            Pay only what you use — $0.01 per call.
          </p>

          <div className="flex flex-wrap gap-4">
            <a
              href="/.well-known/x402.json"
              target="_blank"
              className="px-6 py-3 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#A8860A] text-black font-semibold hover:opacity-90 transition-opacity"
            >
              View Discovery JSON
            </a>
            <a
              href="#endpoints"
              className="px-6 py-3 rounded-lg border border-[#2A2A2A] text-gray-300 hover:border-[#D4AF37] hover:text-white transition-all"
            >
              Explore Endpoints
            </a>
          </div>
        </div>
      </section>

      {/* Compatibility badges */}
      <section className="border-y border-[#1f1f1f] py-8 px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs text-gray-600 uppercase tracking-widest mb-6 text-center">
            Oracle Compatibility
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Chainlink External Adapter", icon: "⛓️", desc: "Price feed format compatible" },
              { label: "Pyth Price Feed Publisher", icon: "🔮", desc: "Pyth network compatible" },
              { label: "x402 Protocol", icon: "💳", desc: "HTTP 402 micropayments" },
              { label: "Agentic.market Bazaar", icon: "🤖", desc: "Auto-registered via discovery" },
            ].map((item) => (
              <div key={item.label} className="card p-4 text-center">
                <div className="text-2xl mb-2">{item.icon}</div>
                <div className="text-sm font-medium text-white mb-1">{item.label}</div>
                <div className="text-xs text-gray-500">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Endpoints */}
      <section id="endpoints" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-3">
            <span className="gold-text">API Endpoints</span>
          </h2>
          <p className="text-gray-400 mb-12">
            All endpoints require an{" "}
            <code className="bg-[#161616] px-2 py-0.5 rounded text-[#D4AF37] text-sm">X-PAYMENT</code>{" "}
            header with a valid x402 USDC payment on Base Mainnet.
          </p>

          <div className="space-y-6">
            {discovery?.endpoints?.map((ep) => (
              <div key={ep.path} className="card p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="px-2 py-0.5 rounded text-xs font-mono bg-[#0a2a0a] text-green-400 border border-green-900">
                        GET
                      </span>
                      <code className="text-[#D4AF37] font-mono text-sm">{ep.path}</code>
                    </div>
                    <p className="text-gray-400 text-sm">{ep.description}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-lg font-bold gold-text">{ep.price}</div>
                    <div className="text-xs text-gray-500">per call (USDC)</div>
                  </div>
                </div>

                <div className="code-block p-3 mb-4">
                  <span className="text-gray-500">$ </span>
                  <span className="text-gray-300">
                    curl -H &quot;X-PAYMENT: &lt;token&gt;&quot; &quot;{ep.exampleUrl}&quot;
                  </span>
                </div>
              </div>
            ))}

            {!discovery && (
              <>
                {[
                  {
                    method: "GET",
                    path: "/api/oracle/realestate/{country}/{city}",
                    desc: "Chainlink-compatible price feed (JPY/SGD/HKD/AUD/KRW per sqm)",
                    price: "$0.01",
                    example: "/api/oracle/realestate/JP/tokyo",
                  },
                  {
                    method: "GET",
                    path: "/api/oracle/index/{country}",
                    desc: "National price index with MoM, YoY, 5Y CAGR",
                    price: "$0.02",
                    example: "/api/oracle/index/JP",
                  },
                  {
                    method: "GET",
                    path: "/api/oracle/rwa/{country}/{asset_type}",
                    desc: "RWA collateral valuation: LTV, volatility, liquidity score",
                    price: "$0.05",
                    example: "/api/oracle/rwa/JP/commercial_tokyo",
                  },
                ].map((ep) => (
                  <div key={ep.path} className="card p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="px-2 py-0.5 rounded text-xs font-mono bg-[#0a2a0a] text-green-400 border border-green-900">
                            {ep.method}
                          </span>
                          <code className="text-[#D4AF37] font-mono text-sm">{ep.path}</code>
                        </div>
                        <p className="text-gray-400 text-sm">{ep.desc}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-lg font-bold gold-text">{ep.price}</div>
                        <div className="text-xs text-gray-500">per call (USDC)</div>
                      </div>
                    </div>
                    <div className="code-block p-3">
                      <span className="text-gray-500">$ </span>
                      <span className="text-gray-300">
                        curl -H &quot;X-PAYMENT: &lt;token&gt;&quot; &quot;https://x402-oracle.vercel.app{ep.example}&quot;
                      </span>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Data Sources */}
      <section className="py-20 px-6 border-t border-[#1f1f1f]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-3">
            <span className="gold-text">Data Sources</span>
          </h2>
          <p className="text-gray-400 mb-12">
            All data is sourced from official government APIs — free, open, and commercially licensed.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(COUNTRY_META).map(([code, meta]) => (
              <div key={code} className="card p-5">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-3xl">{meta.flag}</span>
                  <div>
                    <div className="font-semibold text-white">{meta.label}</div>
                    <div className="text-xs text-gray-500">{code}</div>
                  </div>
                </div>
                <div className="text-sm text-gray-400 mb-2">{meta.source}</div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-[#111] border border-[#2A2A2A] text-xs text-gray-400">
                    {meta.freq}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#111] border border-[#2A2A2A] text-xs text-gray-400">
                    Open Data
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Response example */}
      <section className="py-20 px-6 border-t border-[#1f1f1f]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-12">
            <span className="gold-text">Response Format</span>
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[
              {
                title: "Price Feed (Chainlink)",
                endpoint: "/api/oracle/realestate/JP/tokyo",
                json: `{
  "feed_id": "APAC-RE-JP-TOKYO",
  "price": 850000,
  "decimals": 0,
  "unit": "JPY_per_sqm",
  "timestamp": 1746878400,
  "round_id": 2024120001,
  "answer": 850000,
  "country": "JP",
  "city": "tokyo"
}`,
              },
              {
                title: "Price Index",
                endpoint: "/api/oracle/index/JP",
                json: `{
  "country": "JP",
  "index_type": "residential_land",
  "current": 112.3,
  "mom_change": "+0.3%",
  "yoy_change": "+3.2%",
  "5y_cagr": "+1.8%",
  "cities": {
    "tokyo": 124.5,
    "osaka": 108.2
  }
}`,
              },
              {
                title: "RWA Valuation",
                endpoint: "/api/oracle/rwa/JP/commercial_tokyo",
                json: `{
  "country": "JP",
  "asset_type": "commercial_tokyo",
  "collateral_value_usd": 12500,
  "ltv_recommended": 0.65,
  "volatility_30d": 0.012,
  "liquidity_score": 0.78,
  "last_updated": "2026-05-01"
}`,
              },
            ].map((item) => (
              <div key={item.title} className="card p-5">
                <div className="font-semibold text-white mb-1">{item.title}</div>
                <div className="text-xs text-gray-500 font-mono mb-3">{item.endpoint}</div>
                <pre className="code-block p-3 text-xs text-gray-300 whitespace-pre-wrap">
                  {item.json}
                </pre>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1f1f1f] py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#A8860A]" />
            <span>APAC Real Estate Oracle</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="/.well-known/x402.json" target="_blank" className="hover:text-[#D4AF37] transition-colors">
              x402.json
            </a>
            <a
              href="https://github.com/kato9292929/x402-oracle"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#D4AF37] transition-colors"
            >
              GitHub
            </a>
          </div>
          <div className="text-xs">
            Powered by x402 · Base Mainnet · USDC
          </div>
        </div>
      </footer>
    </main>
  );
}
