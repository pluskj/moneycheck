import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PRODUCT_TYPES, ProductType, getProductsByType, SITE_URL, CURRENT_YEAR } from "@/lib/rates";
import { ProductCard } from "@/components/ProductCard";
import { InterestCalculator } from "@/components/InterestCalculator";
import { LoanCalculator } from "@/components/LoanCalculator";
import { AdSlot } from "@/components/AdSlot";

export function generateStaticParams() {
  return PRODUCT_TYPES.map((t) => ({ type: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ type: string }>;
}): Promise<Metadata> {
  const { type } = await params;
  const info = PRODUCT_TYPES.find((t) => t.slug === type);
  if (!info) return {};
  return {
    title: `${CURRENT_YEAR} ${info.label} 금리 비교 순위 — 은행별 최고·최저 금리`,
    description: `${info.desc}. 시중은행·인터넷은행·저축은행 ${info.label} 금리를 한눈에 비교하고 이자 및 월 상환액을 계산하세요.`,
    alternates: { canonical: `${SITE_URL}/type/${type}/` },
  };
}

export default async function TypePage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const info = PRODUCT_TYPES.find((t) => t.slug === type);
  if (!info) notFound();

  const items = getProductsByType(type as ProductType);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-emerald-700">
        <ArrowLeft className="h-3.5 w-3.5" />
        금리체크 홈
      </Link>

      <header className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {CURRENT_YEAR} {info.label} 금리 비교 ({items.length}개 상품)
        </h1>
        <p className="mt-2 text-sm text-slate-600">{info.desc}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

      <AdSlot slotName={`money-type-${type}`} />

      {info.isLoan ? (
        <LoanCalculator initialRate={items[0]?.baseRate || 3.8} />
      ) : (
        <InterestCalculator
          initialMode={type === "saving" ? "saving" : "deposit"}
          initialRate={items[0]?.maxRate || 3.5}
        />
      )}
    </div>
  );
}
