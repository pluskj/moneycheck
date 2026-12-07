import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SITE_URL } from "@/lib/rates";

export const metadata: Metadata = {
  title: "서비스 소개",
  alternates: { canonical: `${SITE_URL}/about/` },
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-emerald-700">
        <ArrowLeft className="h-3.5 w-3.5" />
        홈으로 돌아가기
      </Link>
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4 text-sm leading-relaxed text-slate-700">
        <h1 className="text-2xl font-extrabold text-slate-900">금리체크(MoneyCheck) 소개</h1>
        <p>
          금리체크는 1금융권 시중은행·인터넷은행·저축은행의 정기예금, 적금, 주택담보대출, 전세자금대출
          금리를 한눈에 비교하고 이자소득세(15.4%)를 반영한 세후 실수령액과 월 상환액을 즉시 계산할 수
          있는 무료 금융 유틸리티 서비스입니다.
        </p>
      </div>
    </article>
  );
}
