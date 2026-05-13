import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "APAC Real Estate Oracle — Powered by x402",
  description:
    "Chainlink / Pyth-compatible APAC real estate land price oracle. DeFi & RWA protocols can access on-chain property data for JP, SG, HK, AU, KR via x402 micropayments.",
  keywords: [
    "oracle",
    "real estate",
    "APAC",
    "DeFi",
    "RWA",
    "Chainlink",
    "Pyth",
    "x402",
    "land price",
    "Japan",
    "Singapore",
    "Hong Kong",
    "Australia",
    "Korea",
  ],
  openGraph: {
    title: "APAC Real Estate Oracle — Powered by x402",
    description:
      "Chainlink / Pyth-compatible APAC real estate land price oracle powered by x402 micropayments.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={outfit.variable}>
      <body className="bg-[#0a0a0a] text-white font-outfit antialiased">{children}</body>
    </html>
  );
}
