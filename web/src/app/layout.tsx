import type { Metadata } from "next";
import Link from "next/link";
import { Landmark } from "lucide-react";
import { SITE_URL, PRODUCT_TYPES, CURRENT_YEAR } from "@/lib/rates";
import { FamilyBar } from "@/components/FamilyBar";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `금리체크 — ${CURRENT_YEAR} 예금·적금·주담대·전세대출 금리 비교 & 세후 이자 계산기`,
    template: "%s | 금리체크",
  },
  description:
    "시중은행·인터넷은행·저축은행 정기예금·적금 최고금리와 주택담보대출·전세자금대출 최저금리를 한눈에 비교하고 세후 이자·월 상환액을 바로 계산하세요.",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "금리체크",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "금리체크" }],
  },
  verification: {
    google:
      process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION ||
      "2XiZVIMaTlvqy2yl8ekmTR9_Ja0qOdhzS90-oYXXeqA",
    other: {
      "naver-site-verification":
        process.env.NEXT_PUBLIC_NAVER_VERIFICATION ||
        "9a56295a48a5a1c9cce61ce5bd8d798457d1d143",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsenseId =
    process.env.NEXT_PUBLIC_ADSENSE_ID || "ca-pub-5710532873615835";

  return (
    <html lang="ko">
      <head>
        {adsenseId && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseId}`}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
            <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-xs">
                <Landmark className="h-5 w-5" />
              </span>
              <span className="text-lg">금리체크</span>
              <span className="hidden rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 sm:inline-block">
                {CURRENT_YEAR}
              </span>
            </Link>

            <nav className="flex items-center gap-1 sm:gap-2 text-sm font-medium text-slate-600">
              {PRODUCT_TYPES.map((t) => (
                <Link
                  key={t.slug}
                  href={`/type/${t.slug}/`}
                  className="rounded-md px-2.5 py-1.5 transition hover:bg-slate-100 hover:text-emerald-700"
                >
                  {t.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <FamilyBar current="money" />

        <footer className="mt-16 border-t border-slate-200 bg-white py-10 text-sm text-slate-500">
          <div className="mx-auto max-w-5xl px-4 space-y-4">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <Landmark className="h-4 w-4 text-emerald-600" />
                <span>금리체크 (MoneyCheck)</span>
              </div>
              <div className="flex flex-wrap gap-4 text-xs">
                <Link href="/amount/5000/" className="hover:text-slate-900">
                  5천만 원 예금이자
                </Link>
                <Link href="/loan/30000/" className="hover:text-slate-900">
                  3억 주담대 월 상환액
                </Link>
                <Link href="/about/" className="hover:text-slate-900">
                  서비스 소개
                </Link>
                <Link href="/privacy/" className="hover:text-slate-900">
                  개인정보처리방침
                </Link>
                <Link href="/sitemap.xml" className="hover:text-slate-900">
                  사이트맵
                </Link>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              본 서비스는 금융감독원 금융상품한눈에 공시 기준 데이터를 바탕으로 참고용 금리 비교 및
              이자·상환액 계산 결과를 제공합니다. 실제 적용 금리는 개인 신용도, 우대조건 충족 여부 및
              금융사 정책에 따라 달라질 수 있으므로 가입 전 해당 금융기관의 공식 안내를 확인하세요.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
