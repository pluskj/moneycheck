import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  LOAN_AMOUNTS,
  getProductsByType,
  calcEqualPaymentLoan,
  formatKRW,
  SITE_URL,
  CURRENT_YEAR,
} from "@/lib/rates";
import { LoanCalculator } from "@/components/LoanCalculator";
import { AdSlot } from "@/components/AdSlot";

export function generateStaticParams() {
  return LOAN_AMOUNTS.map((a) => ({ amount: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ amount: string }>;
}): Promise<Metadata> {
  const { amount } = await params;
  const info = LOAN_AMOUNTS.find((a) => a.slug === amount);
  if (!info) return {};
  return {
    title: `${CURRENT_YEAR} ${info.label} 주택담보대출·전세대출 월 상환액 비교`,
    description: `${info.label} 대출 시 30년 원리금균등 월 납입금과 전세대출 월 이자를 은행별 최저금리 기준으로 비교합니다.`,
    alternates: { canonical: `${SITE_URL}/loan/${amount}/` },
  };
}

export default async function LoanAmountPage({
  params,
}: {
  params: Promise<{ amount: string }>;
}) {
  const { amount } = await params;
  const info = LOAN_AMOUNTS.find((a) => a.slug === amount);
  if (!info) notFound();

  const mortgages = getProductsByType("mortgage");
  const jeonses = getProductsByType("jeonse");

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-blue-700">
        <ArrowLeft className="h-3.5 w-3.5" />
        금리체크 홈
      </Link>

      <header className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {CURRENT_YEAR} {info.label} 대출 월 상환액 비교 (주담대 30년 · 전세대출)
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {info.label}을 빌릴 때 은행별 최저금리 기준 매월 납부해야 하는 원리금과 이자를 비교합니다.
        </p>
      </header>

      <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
            <tr>
              <th className="px-4 py-3">은행 · 주택담보대출</th>
              <th className="px-4 py-3">최저금리</th>
              <th className="px-4 py-3">30년 원리금균등 (월)</th>
              <th className="px-4 py-3">총 이자 합계</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {mortgages.map((p) => {
              const r = calcEqualPaymentLoan(info.won, p.baseRate, 30);
              return (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3.5">
                    <Link href={`/product/${p.slug}/`} className="font-bold text-slate-900 hover:text-blue-700">
                      {p.bankName} · {p.productName}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-blue-700">연 {p.baseRate.toFixed(2)}%</td>
                  <td className="px-4 py-3.5 font-bold text-slate-900">{formatKRW(r.monthly)}</td>
                  <td className="px-4 py-3.5 text-slate-600">{formatKRW(r.totalInterest)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
            <tr>
              <th className="px-4 py-3">은행 · 전세자금대출</th>
              <th className="px-4 py-3">최저금리</th>
              <th className="px-4 py-3">만기일시 월 이자</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {jeonses.map((p) => {
              const monthlyInterest = Math.round((info.won * (p.baseRate / 100)) / 12);
              return (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3.5">
                    <Link href={`/product/${p.slug}/`} className="font-bold text-slate-900 hover:text-blue-700">
                      {p.bankName} · {p.productName}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-blue-700">연 {p.baseRate.toFixed(2)}%</td>
                  <td className="px-4 py-3.5 font-bold text-slate-900">{formatKRW(monthlyInterest)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <AdSlot slotName={`money-loan-${amount}`} />

      <LoanCalculator initialAmount={info.won} initialRate={mortgages[0]?.baseRate || 3.8} />
    </div>
  );
}
