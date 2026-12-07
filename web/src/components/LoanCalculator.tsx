"use client";

import { useMemo, useState } from "react";
import { Home } from "lucide-react";
import { calcEqualPaymentLoan, formatKRW } from "@/lib/rates";

interface LoanCalculatorProps {
  initialAmount?: number;
  initialRate?: number;
  initialYears?: number;
}

export function LoanCalculator({
  initialAmount = 300_000_000,
  initialRate = 3.8,
  initialYears = 30,
}: LoanCalculatorProps) {
  const [amount, setAmount] = useState(initialAmount);
  const [rate, setRate] = useState(initialRate);
  const [years, setYears] = useState(initialYears);

  const equalPayment = useMemo(
    () => calcEqualPaymentLoan(amount, rate, years),
    [amount, rate, years]
  );

  const interestOnlyMonthly = useMemo(
    () => Math.round((amount * (rate / 100)) / 12),
    [amount, rate]
  );

  const firstMonthEqualPrincipal = useMemo(() => {
    const monthlyPrincipal = amount / (years * 12);
    const firstInterest = (amount * (rate / 100)) / 12;
    return Math.round(monthlyPrincipal + firstInterest);
  }, [amount, rate, years]);

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
        <Home className="h-3.5 w-3.5" />
        대출 월 상환액 계산기
      </span>
      <h2 className="mt-2 text-xl font-bold text-slate-900">
        주택담보대출 · 전세자금대출 월 납입금 시뮬레이터
      </h2>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600">대출 원금 (원)</label>
          <input
            type="number"
            min={1_000_000}
            step={10_000_000}
            value={amount}
            onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[100_000_000, 200_000_000, 300_000_000, 500_000_000].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setAmount(v)}
                className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-700"
              >
                {v / 100_000_000}억
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600">연 대출금리 (%)</label>
          <input
            type="number"
            min={0.5}
            max={20}
            step={0.05}
            value={rate}
            onChange={(e) => setRate(Math.max(0, Number(e.target.value)))}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[3.5, 3.8, 4.2, 4.8].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRate(r)}
                className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-700"
              >
                {r}%
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600">상환 기간 (년)</label>
          <input
            type="number"
            min={1}
            max={50}
            value={years}
            onChange={(e) => setYears(Math.max(1, Number(e.target.value)))}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[2, 10, 30, 40].map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => setYears(y)}
                className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-700"
              >
                {y}년
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4">
          <div className="text-xs font-semibold text-blue-700">원리금균등 월 납입금</div>
          <div className="mt-1 text-xl font-extrabold text-blue-900">
            {formatKRW(equalPayment.monthly)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            총 이자: {formatKRW(equalPayment.totalInterest)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-xs font-semibold text-slate-600">원금균등 첫 달 납입금</div>
          <div className="mt-1 text-xl font-extrabold text-slate-900">
            {formatKRW(firstMonthEqualPrincipal)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            매달 이자가 조금씩 줄어드는 방식
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-xs font-semibold text-slate-600">만기일시 월 이자 (전세대출)</div>
          <div className="mt-1 text-xl font-extrabold text-slate-900">
            {formatKRW(interestOnlyMonthly)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            매달 이자만 납부, 만기에 원금 상환
          </div>
        </div>
      </div>
    </section>
  );
}
