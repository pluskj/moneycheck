import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getBanks, getProductsByBank, SITE_URL, CURRENT_YEAR } from "@/lib/rates";
import { ProductCard } from "@/components/ProductCard";
import { AdSlot } from "@/components/AdSlot";

export function generateStaticParams() {
  return getBanks().map((b) => ({ bank: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ bank: string }>;
}): Promise<Metadata> {
  const { bank } = await params;
  const items = getProductsByBank(bank);
  if (!items.length) return {};
  const bankName = items[0].bankName;
  return {
    title: `${CURRENT_YEAR} ${bankName} 예금·적금·대출 금리 총정리`,
    description: `${bankName}의 정기예금, 적금, 주택담보대출, 전세자금대출 금리와 우대조건을 한눈에 확인하세요.`,
    alternates: { canonical: `${SITE_URL}/bank/${bank}/` },
  };
}

export default async function BankPage({
  params,
}: {
  params: Promise<{ bank: string }>;
}) {
  const { bank } = await params;
  const items = getProductsByBank(bank);
  if (!items.length) notFound();
  const bankName = items[0].bankName;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-emerald-700">
        <ArrowLeft className="h-3.5 w-3.5" />
        금리체크 홈
      </Link>

      <header className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {CURRENT_YEAR} {bankName} 금리 총정리 ({items.length}개 상품)
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {bankName}에서 판매 중인 주요 예·적금 및 대출 상품의 기본금리·우대금리를 비교합니다.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

      <AdSlot slotName={`money-bank-${bank}`} />
    </div>
  );
}
