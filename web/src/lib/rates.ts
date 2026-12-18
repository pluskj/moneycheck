import ratesData from "@/data/rates.json";
import metaData from "@/data/meta.json";

export type ProductType = "deposit" | "saving" | "mortgage" | "jeonse";

export interface RateProduct {
  id: string;
  slug: string;
  type: ProductType;
  typeLabel: string;
  sector: string;
  bankSlug: string;
  bankName: string;
  productName: string;
  baseRate: number;
  maxRate: number;
  termMonths: number;
  joinWay: string;
  specialCondition: string;
  joinMember: string;
  rateType: string;
  source: string;
  updatedAt?: string;
}

export interface RatesMeta {
  lastUpdated: string;
  totalProducts: number;
  typeCounts: Record<string, number>;
  bankCounts: Record<string, number>;
  topDepositRate: number;
  topSavingRate: number;
  minMortgageRate: number;
  minJeonseRate: number;
}

export const CURRENT_YEAR = new Date(
  Date.now() + 9 * 60 * 60 * 1000
).getUTCFullYear();

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://money.mpluskj.com"
).replace(/\/$/, "");

export const PRODUCT_TYPES: {
  slug: ProductType;
  label: string;
  desc: string;
  isLoan: boolean;
}[] = [
  { slug: "deposit", label: "정기예금", desc: "1금융·저축은행 최고 금리 예금 비교", isLoan: false },
  { slug: "saving", label: "적금", desc: "월 납입 고금리·청년·우대 적금 비교", isLoan: false },
  { slug: "mortgage", label: "주택담보대출", desc: "시중·인터넷은행 주담대 최저 금리", isLoan: true },
  { slug: "jeonse", label: "전세자금대출", desc: "HF·HUG·청년 전세대출 금리 비교", isLoan: true },
];

export const DEPOSIT_AMOUNTS = [
  { slug: "500", label: "500만 원", won: 5_000_000 },
  { slug: "1000", label: "1,000만 원", won: 10_000_000 },
  { slug: "2000", label: "2,000만 원", won: 20_000_000 },
  { slug: "3000", label: "3,000만 원", won: 30_000_000 },
  { slug: "4000", label: "4,000만 원", won: 40_000_000 },
  { slug: "5000", label: "5,000만 원", won: 50_000_000 },
  { slug: "6000", label: "6,000만 원", won: 60_000_000 },
  { slug: "7000", label: "7,000만 원", won: 70_000_000 },
  { slug: "8000", label: "8,000만 원", won: 80_000_000 },
  { slug: "10000", label: "1억 원", won: 100_000_000 },
  { slug: "15000", label: "1억 5천만 원", won: 150_000_000 },
  { slug: "20000", label: "2억 원", won: 200_000_000 },
  { slug: "30000", label: "3억 원", won: 300_000_000 },
  { slug: "50000", label: "5억 원", won: 500_000_000 },
  { slug: "100000", label: "10억 원", won: 1_000_000_000 },
] as const;

export const LOAN_AMOUNTS = [
  { slug: "3000", label: "3,000만 원", won: 30_000_000 },
  { slug: "5000", label: "5,000만 원", won: 50_000_000 },
  { slug: "7000", label: "7,000만 원", won: 70_000_000 },
  { slug: "10000", label: "1억 원", won: 100_000_000 },
  { slug: "15000", label: "1억 5천만 원", won: 150_000_000 },
  { slug: "20000", label: "2억 원", won: 200_000_000 },
  { slug: "25000", label: "2억 5천만 원", won: 250_000_000 },
  { slug: "30000", label: "3억 원", won: 300_000_000 },
  { slug: "35000", label: "3억 5천만 원", won: 350_000_000 },
  { slug: "40000", label: "4억 원", won: 400_000_000 },
  { slug: "45000", label: "4억 5천만 원", won: 450_000_000 },
  { slug: "50000", label: "5억 원", won: 500_000_000 },
  { slug: "60000", label: "6억 원", won: 600_000_000 },
  { slug: "70000", label: "7억 원", won: 700_000_000 },
  { slug: "100000", label: "10억 원", won: 1_000_000_000 },
] as const;

const products = ratesData as RateProduct[];
const meta = metaData as RatesMeta;

export function getAllProducts(): RateProduct[] {
  return products;
}

export function getRatesMeta(): RatesMeta {
  return meta;
}

export function getProductBySlug(slug: string): RateProduct | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductsByType(type: ProductType): RateProduct[] {
  return products.filter((p) => p.type === type);
}

export function getBanks(): { slug: string; name: string; count: number }[] {
  const map = new Map<string, { slug: string; name: string; count: number }>();
  for (const p of products) {
    const existing = map.get(p.bankSlug);
    if (existing) existing.count += 1;
    else map.set(p.bankSlug, { slug: p.bankSlug, name: p.bankName, count: 1 });
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count);
}

export function getProductsByBank(bankSlug: string): RateProduct[] {
  return products.filter((p) => p.bankSlug === bankSlug);
}

export function calcDepositInterest(
  principal: number,
  annualRatePct: number,
  months: number,
  taxRate = 0.154
) {
  const gross = Math.round(principal * (annualRatePct / 100) * (months / 12));
  const tax = Math.round(gross * taxRate);
  const net = gross - tax;
  return { gross, tax, net, total: principal + net };
}

export function calcSavingInterest(
  monthly: number,
  annualRatePct: number,
  months: number,
  taxRate = 0.154
) {
  const principal = monthly * months;
  const gross = Math.round(
    monthly * (annualRatePct / 100) * ((months * (months + 1)) / 24)
  );
  const tax = Math.round(gross * taxRate);
  const net = gross - tax;
  return { principal, gross, tax, net, total: principal + net };
}

export function calcEqualPaymentLoan(
  principal: number,
  annualRatePct: number,
  years: number
) {
  const r = annualRatePct / 100 / 12;
  const n = years * 12;
  if (r === 0) {
    const monthly = Math.round(principal / n);
    return { monthly, totalInterest: 0, totalPayment: principal };
  }
  const factor = Math.pow(1 + r, n);
  const monthly = Math.round((principal * r * factor) / (factor - 1));
  const totalPayment = monthly * n;
  return { monthly, totalInterest: totalPayment - principal, totalPayment };
}

export function formatKRW(amount: number): string {
  return `${Math.round(amount).toLocaleString("ko-KR")}원`;
}
