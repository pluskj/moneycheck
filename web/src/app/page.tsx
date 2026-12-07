import Link from "next/link";
import { TrendingUp, Building2, ArrowUpRight, RefreshCw } from "lucide-react";
import {
  getRatesMeta,
  getProductsByType,
  getBanks,
  DEPOSIT_AMOUNTS,
  LOAN_AMOUNTS,
} from "@/lib/rates";
import { InterestCalculator } from "@/components/InterestCalculator";
import { LoanCalculator } from "@/components/LoanCalculator";
import { ProductCard } from "@/components/ProductCard";
import { AdSlot } from "@/components/AdSlot";

export default function HomePage() {
  const meta = getRatesMeta();
  const topDeposits = getProductsByType("deposit").slice(0, 4);
  const topLoans = [
    ...getProductsByType("mortgage").slice(0, 2),
    ...getProductsByType("jeonse").slice(0, 2),
  ];
  const banks = getBanks();
  const updated = meta.lastUpdated?.slice(0, 10) || "2026-12-07";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12 space-y-12">
      {/* Hero */}
      <section className="text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
          <RefreshCw className="h-3.5 w-3.5" />
          금융감독원 공시 기준 매일 업데이트 ({updated})
        </div>
        <h1 className="mx-auto max-w-3xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-tight">
          예금·적금 최고금리와 대출 최저금리,
          <br />
          <span className="text-emerald-600">세후 실수령액으로 한눈에 비교</span>
        </h1>
        <p className="mx-auto max-w-2xl text-sm text-slate-600 sm:text-base">
          1금융권 시중은행·인터넷은행·저축은행 금리를 한곳에서 비교하고 이자소득세(15.4%)를 뺀
          실제 수령액과 주담대·전세대출 월 납입금을 바로 계산하세요.
        </p>

        {/* Live KPI Summary */}
        <div className="mx-auto grid max-w-3xl grid-cols-2 gap-3 pt-3 sm:grid-cols-4">
          <Link href="/type/deposit/" className="rounded-2xl border border-slate-200 bg-white p-4 hover:border-emerald-300">
            <div className="text-xs text-slate-500">정기예금 최고</div>
            <div className="mt-1 text-xl font-extrabold text-emerald-700">연 {meta.topDepositRate.toFixed(2)}%</div>
          </Link>
          <Link href="/type/saving/" className="rounded-2xl border border-slate-200 bg-white p-4 hover:border-emerald-300">
            <div className="text-xs text-slate-500">적금 최고</div>
            <div className="mt-1 text-xl font-extrabold text-emerald-700">연 {meta.topSavingRate.toFixed(2)}%</div>
          </Link>
          <Link href="/type/mortgage/" className="rounded-2xl border border-slate-200 bg-white p-4 hover:border-blue-300">
            <div className="text-xs text-slate-500">주담대 최저</div>
            <div className="mt-1 text-xl font-extrabold text-blue-700">연 {meta.minMortgageRate.toFixed(2)}%</div>
          </Link>
          <Link href="/type/jeonse/" className="rounded-2xl border border-slate-200 bg-white p-4 hover:border-blue-300">
            <div className="text-xs text-slate-500">전세대출 최저</div>
            <div className="mt-1 text-xl font-extrabold text-blue-700">연 {meta.minJeonseRate.toFixed(2)}%</div>
          </Link>
        </div>
      </section>

      <InterestCalculator />

      <AdSlot slotName="money-home-mid1" />

      <LoanCalculator />

      {/* Top Deposits */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <TrendingUp className="h-5 w-5 text-emerald-600" />
            정기예금 최고금리 TOP 4
          </h2>
          <Link href="/type/deposit/" className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline">
            전체 보기 <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {topDeposits.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Top Loans */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">주택담보 · 전세자금대출 최저금리</h2>
          <Link href="/type/mortgage/" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline">
            주담대 전체 보기 <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {topLoans.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <AdSlot slotName="money-home-mid2" />

      {/* Programmatic SEO Hubs */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">금액별 정기예금 세후 이자 비교</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {DEPOSIT_AMOUNTS.map((a) => (
              <Link
                key={a.slug}
                href={`/amount/${a.slug}/`}
                className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
              >
                {a.label} 예금 이자
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">금액별 주담대·전세대출 월 상환액</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {LOAN_AMOUNTS.map((a) => (
              <Link
                key={a.slug}
                href={`/loan/${a.slug}/`}
                className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                {a.label} 대출 월 상환액
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bank Directory */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Building2 className="h-4 w-4 text-emerald-600" />
          은행별 금리 한눈에 보기
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {banks.map((b) => (
            <Link
              key={b.slug}
              href={`/bank/${b.slug}/`}
              className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
            >
              {b.name} ({b.count})
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
