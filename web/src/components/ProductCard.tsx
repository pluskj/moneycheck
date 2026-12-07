import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RateProduct } from "@/lib/rates";

export function ProductCard({ product }: { product: RateProduct }) {
  const isLoan = product.type === "mortgage" || product.type === "jeonse";

  return (
    <Link
      href={`/product/${product.slug}/`}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
    >
      <div>
        <div className="mb-2.5 flex items-center gap-1.5 text-xs">
          <span
            className={`rounded-full px-2.5 py-0.5 font-semibold ${
              isLoan
                ? "bg-blue-50 text-blue-700"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {product.typeLabel}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600">
            {product.sector}
          </span>
          <span className="ml-auto text-[11px] text-slate-400">{product.rateType}</span>
        </div>

        <div className="text-xs font-semibold text-slate-500">{product.bankName}</div>
        <h3 className="mt-0.5 text-base font-bold text-slate-900 group-hover:text-emerald-700">
          {product.productName}
        </h3>

        <div className="mt-3 flex items-baseline gap-3">
          {isLoan ? (
            <>
              <div>
                <span className="text-[11px] text-slate-500 block">최저 금리</span>
                <span className="text-2xl font-extrabold text-blue-700">
                  연 {product.baseRate.toFixed(2)}%
                </span>
              </div>
              <div className="text-xs text-slate-400">
                최고 연 {product.maxRate.toFixed(2)}%
              </div>
            </>
          ) : (
            <>
              <div>
                <span className="text-[11px] text-slate-500 block">최고 금리</span>
                <span className="text-2xl font-extrabold text-emerald-700">
                  연 {product.maxRate.toFixed(2)}%
                </span>
              </div>
              <div className="text-xs text-slate-400">
                기본 연 {product.baseRate.toFixed(2)}%
              </div>
            </>
          )}
        </div>

        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
          {product.specialCondition}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span>{product.joinWay}</span>
        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
          이자·상환 계산
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
