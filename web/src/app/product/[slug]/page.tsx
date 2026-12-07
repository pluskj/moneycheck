import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAllProducts, getProductBySlug, SITE_URL } from "@/lib/rates";
import { InterestCalculator } from "@/components/InterestCalculator";
import { LoanCalculator } from "@/components/LoanCalculator";
import { AdSlot } from "@/components/AdSlot";

export function generateStaticParams() {
  return getAllProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = getProductBySlug(slug);
  if (!p) return {};
  const isLoan = p.type === "mortgage" || p.type === "jeonse";
  return {
    title: `${p.bankName} ${p.productName} 금리·우대조건 & ${isLoan ? "월 상환액" : "세후 이자"} 계산`,
    description: `${p.bankName} ${p.productName} (${p.typeLabel}): ${isLoan ? `최저 연 ${p.baseRate}%` : `최고 연 ${p.maxRate}%`}. ${p.specialCondition}`,
    alternates: { canonical: `${SITE_URL}/product/${p.slug}/` },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = getProductBySlug(slug);
  if (!p) notFound();
  const isLoan = p.type === "mortgage" || p.type === "jeonse";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FinancialProduct",
    name: `${p.bankName} ${p.productName}`,
    category: p.typeLabel,
    description: p.specialCondition,
    interestRate: isLoan ? p.baseRate : p.maxRate,
    url: `${SITE_URL}/product/${p.slug}/`,
  };

  return (
    <article className="mx-auto max-w-4xl px-4 py-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-emerald-700">
          <ArrowLeft className="h-3.5 w-3.5" />
          홈
        </Link>
        <span>/</span>
        <Link href={`/type/${p.type}/`} className="hover:text-emerald-700">
          {p.typeLabel}
        </Link>
        <span>/</span>
        <Link href={`/bank/${p.bankSlug}/`} className="hover:text-emerald-700">
          {p.bankName}
        </Link>
      </nav>

      <header className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
            {p.typeLabel}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-600">
            {p.sector}
          </span>
          <span className="ml-auto text-slate-400">{p.source}</span>
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {p.bankName} {p.productName}
        </h1>

        <div className="grid gap-3 sm:grid-cols-3 pt-2">
          <div className="rounded-2xl bg-emerald-50 p-4">
            <div className="text-xs text-emerald-700 font-semibold">
              {isLoan ? "최저 금리" : "최고 금리"}
            </div>
            <div className="mt-1 text-2xl font-extrabold text-emerald-800">
              연 {(isLoan ? p.baseRate : p.maxRate).toFixed(2)}%
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="text-xs text-slate-500">
              {isLoan ? "최고 금리" : "기본 금리"}
            </div>
            <div className="mt-1 text-2xl font-bold text-slate-800">
              연 {(isLoan ? p.maxRate : p.baseRate).toFixed(2)}%
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="text-xs text-slate-500">금리 유형 / 기간</div>
            <div className="mt-1 text-lg font-bold text-slate-800">
              {p.rateType} · {p.termMonths}개월
            </div>
          </div>
        </div>

        <dl className="divide-y divide-slate-100 pt-2 text-sm">
          <div className="grid gap-1 py-3 sm:grid-cols-4">
            <dt className="font-semibold text-slate-500">우대조건·특징</dt>
            <dd className="text-slate-800 sm:col-span-3">{p.specialCondition}</dd>
          </div>
          <div className="grid gap-1 py-3 sm:grid-cols-4">
            <dt className="font-semibold text-slate-500">가입 대상</dt>
            <dd className="text-slate-800 sm:col-span-3">{p.joinMember}</dd>
          </div>
          <div className="grid gap-1 py-3 sm:grid-cols-4">
            <dt className="font-semibold text-slate-500">가입 방법</dt>
            <dd className="text-slate-800 sm:col-span-3">{p.joinWay}</dd>
          </div>
        </dl>
      </header>

      <AdSlot slotName={`money-product-${p.slug}`} />

      {isLoan ? (
        <LoanCalculator
          initialRate={p.baseRate}
          initialYears={p.type === "jeonse" ? 2 : 30}
          initialAmount={p.type === "jeonse" ? 200_000_000 : 300_000_000}
        />
      ) : (
        <InterestCalculator
          initialMode={p.type === "saving" ? "saving" : "deposit"}
          initialAmount={p.type === "saving" ? 500_000 : 50_000_000}
          initialRate={p.maxRate}
          initialMonths={p.termMonths}
        />
      )}
    </article>
  );
}
