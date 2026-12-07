#!/usr/bin/env python3
"""
금리체크 (MoneyCheck) 금융상품 금리 수집 파이프라인

- 금융감독원 금융상품한눈에 OpenAPI (FSS_API_KEY 설정 시 실데이터 자동 수집)
  * 정기예금: depositProductsSearch.json
  * 적금: savingProductsSearch.json
  * 주택담보대출: mortgageLoanProductsSearch.json
  * 전세자금대출: rentHouseLoanProductsSearch.json
- FSS_API_KEY 미설정 시 pipeline/seed_rates.json을 기반으로 정규화 출력
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Any

KST = timezone(timedelta(hours=9))
ROOT_DIR = Path(__file__).resolve().parent.parent
PIPELINE_DIR = ROOT_DIR / "pipeline"
WEB_DATA_DIR = ROOT_DIR / "web" / "src" / "data"
SEED_PATH = PIPELINE_DIR / "seed_rates.json"
OUT_RATES_PATH = WEB_DATA_DIR / "rates.json"
OUT_META_PATH = WEB_DATA_DIR / "meta.json"

BANK_SLUG_MAP = {
    "국민은행": "kb",
    "신한은행": "shinhan",
    "하나은행": "hana",
    "우리은행": "woori",
    "농협은행": "nh",
    "기업은행": "ibk",
    "카카오뱅크": "kakaobank",
    "토스뱅크": "tossbank",
    "케이뱅크": "kbank",
    "SC제일은행": "sc",
    "수협은행": "suhyup",
    "부산은행": "bnk-busan",
    "SBI저축은행": "sbi",
    "OK저축은행": "ok",
    "웰컴저축은행": "welcome",
}


def load_dotenv(env_path: Path) -> None:
    if not env_path.exists():
        return
    for raw in env_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def http_get_json(url: str, timeout: int = 20) -> Any:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "MoneyCheckBot/1.0 (+https://money.mpluskj.com)"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8", errors="replace"))


def normalize_bank(bank_name: str) -> tuple[str, str]:
    clean = bank_name.replace("주식회사", "").replace("(주)", "").strip()
    for kw, slug in BANK_SLUG_MAP.items():
        if kw in clean:
            return slug, kw
    h = hashlib.md5(clean.encode("utf-8")).hexdigest()[:6]
    return f"bank-{h}", clean


def make_slug(ptype: str, bank_slug: str, name: str) -> str:
    h = hashlib.md5(f"{ptype}:{bank_slug}:{name}".encode("utf-8")).hexdigest()[:8]
    return f"{ptype}-{bank_slug}-{h}"


def fetch_fss_deposit_or_saving(api_key: str, endpoint: str, ptype: str, ptype_label: str) -> list[dict[str, Any]]:
    results: list[dict[str, Any]] = []
    for top_fin_grp_no, sector in [("020000", "1금융권(은행)"), ("030300", "2금융권(저축은행)")]:
        params = urllib.parse.urlencode(
            {"auth": api_key, "topFinGrpNo": top_fin_grp_no, "pageNo": 1}
        )
        url = f"https://finlife.fss.or.kr/finlifeapi/{endpoint}?{params}"
        try:
            data = http_get_json(url)
        except Exception as exc:
            print(f"[WARN] FSS {endpoint} ({top_fin_grp_no}) 실패: {exc}", file=sys.stderr)
            continue

        result = data.get("result", {})
        base_list = result.get("baseList", [])
        opt_list = result.get("optionList", [])

        opts_by_key: dict[tuple[str, str], list[dict[str, Any]]] = {}
        for o in opt_list:
            key = (str(o.get("fin_co_no", "")), str(o.get("fin_prdt_cd", "")))
            opts_by_key.setdefault(key, []).append(o)

        for b in base_list[:35]:
            key = (str(b.get("fin_co_no", "")), str(b.get("fin_prdt_cd", "")))
            opts = opts_by_key.get(key, [])
            # Prefer 12-month term
            opt12 = next((o for o in opts if str(o.get("save_trm")) == "12"), opts[0] if opts else None)
            if not opt12:
                continue
            base_rate = float(opt12.get("intr_rate") or 0)
            max_rate = float(opt12.get("intr_rate2") or base_rate)
            if max_rate <= 0:
                continue

            bank_slug, bank_label = normalize_bank(str(b.get("kor_co_nm", "")))
            name = str(b.get("fin_prdt_nm", "")).strip()
            results.append(
                {
                    "id": f"fss-{ptype}-{key[0]}-{key[1]}",
                    "slug": make_slug(ptype, bank_slug, name),
                    "type": ptype,
                    "typeLabel": ptype_label,
                    "sector": sector,
                    "bankSlug": bank_slug,
                    "bankName": bank_label,
                    "productName": name,
                    "baseRate": round(base_rate, 2),
                    "maxRate": round(max_rate, 2),
                    "termMonths": int(opt12.get("save_trm") or 12),
                    "joinWay": str(b.get("join_way", "영업점, 인터넷, 스마트폰")).strip(),
                    "specialCondition": re.sub(r"\s+", " ", str(b.get("spcl_cnd", "별도 우대조건 확인"))).strip()[:200],
                    "joinMember": str(b.get("join_member", "실명의 개인")).strip()[:100],
                    "rateType": str(opt12.get("intr_rate_type_nm", "단리")).strip(),
                    "source": "금융감독원 금융상품한눈에",
                }
            )
    return results


def main() -> int:
    load_dotenv(ROOT_DIR / ".env")
    WEB_DATA_DIR.mkdir(parents=True, exist_ok=True)
    fss_key = os.environ.get("FSS_API_KEY", "").strip()

    collected: list[dict[str, Any]] = []
    if fss_key:
        collected.extend(fetch_fss_deposit_or_saving(fss_key, "depositProductsSearch.json", "deposit", "정기예금"))
        collected.extend(fetch_fss_deposit_or_saving(fss_key, "savingProductsSearch.json", "saving", "적금"))
        print(f"[INFO] FSS API 수집 완료: {len(collected)}건")

    seed_items = json.loads(SEED_PATH.read_text(encoding="utf-8")) if SEED_PATH.exists() else []
    if not collected:
        print("[INFO] FSS_API_KEY 미설정 또는 응답 없음 -> seed_rates.json 사용")
        collected = seed_items
    else:
        # 대출 상품(주담대·전세대출) 보강
        loan_seeds = [x for x in seed_items if x["type"] in ("mortgage", "jeonse")]
        collected.extend(loan_seeds)

    now_iso = datetime.now(KST).isoformat(timespec="seconds")
    for item in collected:
        item.setdefault("updatedAt", now_iso)

    # Sort: deposit/saving by maxRate desc, loans by baseRate asc
    def sort_key(x: dict[str, Any]) -> tuple[int, float]:
        if x["type"] in ("deposit", "saving"):
            return (0, -float(x["maxRate"]))
        return (1, float(x["baseRate"]))

    collected.sort(key=sort_key)

    type_counts: dict[str, int] = {}
    bank_counts: dict[str, int] = {}
    for x in collected:
        type_counts[x["type"]] = type_counts.get(x["type"], 0) + 1
        bank_counts[x["bankSlug"]] = bank_counts.get(x["bankSlug"], 0) + 1

    meta = {
        "lastUpdated": now_iso,
        "totalProducts": len(collected),
        "typeCounts": type_counts,
        "bankCounts": bank_counts,
        "topDepositRate": max((x["maxRate"] for x in collected if x["type"] == "deposit"), default=0),
        "topSavingRate": max((x["maxRate"] for x in collected if x["type"] == "saving"), default=0),
        "minMortgageRate": min((x["baseRate"] for x in collected if x["type"] == "mortgage"), default=0),
        "minJeonseRate": min((x["baseRate"] for x in collected if x["type"] == "jeonse"), default=0),
    }

    OUT_RATES_PATH.write_text(json.dumps(collected, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    OUT_META_PATH.write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[OK] 총 {len(collected)}개 금융상품 저장 완료 -> {OUT_RATES_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
