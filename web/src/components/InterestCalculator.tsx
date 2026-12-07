"use client";

import { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { calcDepositInterest, calcSavingInterest, formatKRW } from "@/lib/rates";

interface InterestCalculatorProps {
  initialMode?: "deposit" | "saving";
  initialAmount?: number;
  initialRate?: number;
  initialMonths?: number;
}

export function InterestCalculator({
  initialMode = "deposit",
  initialAmount = 50_000_000,
  initialRate = 3.5,
  initialMonths = 12,
}: InterestCalculatorProps) {
  const [mode, setMode] = useState<"deposit" | "saving">(initialMode);
  const [amount, setAmount] = useState<number>(initialAmount);
  const [rate, setRate] = useState<number>(initialRate);
  const [months, setMonths] = useState<number>(initialMonths);
  const [taxType, setTaxType] = useState<"normal" | "preferential" | "exempt">("normal");

  const taxRate = taxType === "normal" ? 0.154 : taxType === "preferential" ? 0.095 : 0;

  const result = useMemo(() => {
    if (mode === "deposit") {
      const r = calcDepositInterest(amount, rate, months, taxRate);
      return { principal: amount, ...r };
    }
    return calcSavingInterest(amount, rate, months, taxRate);
  }, [mode, amount, rate, months, taxRate]);

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Calculator className="h-3.5 w-3.5" />
            세후 실수령 이자 계산기
          </span>
          <h2 className="mt-2 text-xl font-bold text-slate-900">
            예금 · 적금 만기 수령액 바로 계산
          </h2>
        </div>

        <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode("deposit");
              if (amount < 5_000_000) setAmount(50_000_000);
            }}
            className={`rounded-lg px-3.5 py-1.5 transition ${
              mode === "deposit" ? "bg-white text-emerald-700 shadow-xs" : "text-slate-600"
            }`}
          >
            정기예금
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("saving");
              if (amount >= 5_000_000) setAmount(500_000);
            }}
            className={`rounded-lg px-3.5 py-1.5 transition ${
              mode === "saving" ? "bg-white text-emerald-700 shadow-xs" : "text-slate-600"
            }`}
          >
            정기적금
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600">
            {mode === "deposit" ? "예치 원금 (원)" : "월 납입액 (원)"}
          </label>
          <input
            type="number"
            min={10000}
            step={mode === "deposit" ? 1_000_000 : 100_000}
            value={amount}
            onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(mode === "deposit"
              ? [10_000_000, 30_000_000, 50_000_000, 100_000_000]
              : [300_000, 500_000, 1_000_000, 2_000_000]
            ).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(preset)}
                className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
              >
                {preset >= 100_000_000
                  ? `${preset / 100_000_000}억`
                  : `${preset / 10_000}만`}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600">
            연 이자율 (%)
          </label>
          <input
            type="number"
            min={0.1}
            max={20}
            step={0.05}
            value={rate}
            onChange={(e) => setRate(Math.max(0, Number(e.target.value)))}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[3.0, 3.25, 3.7, 5.0].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRate(r)}
                className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
              >
                {r}%
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600">
            가입 기간 (개월)
          </label>
          <input
            type="number"
            min={1}
            max={60}
            value={months}
            onChange={(e) => setMonths(Math.max(1, Number(e.target.value)))}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[6, 12, 24, 36].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMonths(m)}
                className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
              >
                {m}개월
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tax Mode */}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-slate-500">이자 과세:</span>
        {[
          { id: "normal", label: "일반과세 (15.4%)" },
          { id: "preferential", label: "세금우대 (9.5%)" },
          { id: "exempt", label: "비과세 (0%)" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTaxType(t.id as "normal" | "preferential" | "exempt")}
            className={`rounded-full px-3 py-1 font-semibold transition ${
              taxType === t.id
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Result Box */}
      <div className="mt-6 grid gap-3 rounded-2xl bg-emerald-50/70 p-5 border border-emerald-100 sm:grid-cols-4">
        <div>
          <div className="text-xs text-slate-500">납입 원금 합계</div>
          <div className="mt-1 text-base font-bold text-slate-900">
            {formatKRW(result.principal)}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">세전 이자</div>
          <div className="mt-1 text-base font-bold text-slate-800">
            +{formatKRW(result.gross)}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">이자소득세</div>
          <div className="mt-1 text-base font-bold text-rose-600">
            -{formatKRW(result.tax)}
          </div>
        </div>
        <div>
          <div className="text-xs font-semibold text-emerald-700">세후 실수령액</div>
          <div className="mt-1 text-xl font-extrabold text-emerald-700">
            {formatKRW(result.total)}
          </div>
          <div className="text-[11px] font-semibold text-emerald-600">
            세후 이자 +{formatKRW(result.net)}
          </div>
        </div>
      </div>
    </section>
  );
}
