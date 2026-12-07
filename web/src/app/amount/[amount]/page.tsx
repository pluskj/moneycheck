import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  DEPOSIT_AMOUNTS,
  getProductsByType,
  calcDepositInterest,
  formatKRW,
  SITE_URL,
  CURRENT_YEAR,
} from "@/lib/rates";
import { InterestCalculator } from "@/components/InterestCalculator";
import { AdSlot } from "@/components/AdSlot";

export function generateStaticParams() {
  return DEPOSIT_AMOUNTS.map((a) => ({ amount: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ amount: string }>;
}): Promise<Metadata> {
  const { amount } = await params;
  const info = DEPOSIT_AMOUNTS.find((a) => a.slug === amount);
  if (!info) return {};
  return {
    title: `${CURRENT_YEAR} ${info.label} 정기예금 이자 비교 — 은행별 세후 실수령액 TOP`,
    description: `${info.label}을 1년 정기예금에 넣으면 세후 이자가 얼마일까? 1금융·저축은행 최고금리 기준 실수령액을 비교하세요.`,
    alternates: { canonical: `${SITE_URL}/amount/${amount}/` },
  };
}

export default async function DepositAmountPage({
  params,
}: {
  params: Promise<{ amount: string }>;
}) {
  const { amount } = await params;
  const info = DEPOSIT_AMOUNTS.find((a) => a.slug === amount);
  if (!info) notFound();

  const deposits = getProductsByType("deposit");

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-emerald-700">
        <ArrowLeft className="h-3.5 w-3.5" />
        금리체크 홈
      </Link>

      <header className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {CURRENT_YEAR} {info.label} 정기예금 1년 세후 이자 비교
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {info.label} 예치 시 이자소득세 15.4%(일반과세)를 제외한 실제 만기 수령 이자를 은행별로
          비교했습니다.
        </p>
      </header>

      <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
            <tr>
              <th className="px-4 py-3">은행 · 상품명</th>
              <th className="px-4 py-3">최고금리</th>
              <th className="px-4 py-3">세전 이자</th>
              <th className="px-4 py-3">세후 이자 (15.4%)</th>
              <th className="px-4 py-3">만기 실수령액</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {deposits.map((p) => {
              const r = calcDepositInterest(info.won, p.maxRate, 12, 0.154);
              return (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3.5">
                    <Link href={`/product/${p.slug}/`} className="font-bold text-slate-900 hover:text-emerald-700">
                      {p.bankName} · {p.productName}
                    </Link>
                    <div className="text-[11px] text-slate-400">{p.sector}</div>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-emerald-700">연 {p.maxRate.toFixed(2)}%</td>
                  <td className="px-4 py-3.5 text-slate-600">{formatKRW(r.gross)}</td>
                  <td className="px-4 py-3.5 font-bold text-slate-900">{formatKRW(r.net)}</td>
                  <td className="px-4 py-3.5 font-bold text-emerald-700">{formatKRW(r.total)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <AdSlot slotName={`money-amount-${amount}`} />

      <InterestCalculator initialMode="deposit" initialAmount={info.won} initialRate={deposits[0]?.maxRate || 3.5} />
    </div>
  );
}
