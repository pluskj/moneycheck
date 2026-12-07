import type { MetadataRoute } from "next";
import {
  getAllProducts,
  getBanks,
  PRODUCT_TYPES,
  DEPOSIT_AMOUNTS,
  LOAN_AMOUNTS,
  SITE_URL,
} from "@/lib/rates";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/about/`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/privacy/`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    ...PRODUCT_TYPES.map((t) => ({
      url: `${SITE_URL}/type/${t.slug}/`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
    ...DEPOSIT_AMOUNTS.map((a) => ({
      url: `${SITE_URL}/amount/${a.slug}/`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.85,
    })),
    ...LOAN_AMOUNTS.map((a) => ({
      url: `${SITE_URL}/loan/${a.slug}/`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.85,
    })),
    ...getBanks().map((b) => ({
      url: `${SITE_URL}/bank/${b.slug}/`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...getAllProducts().map((p) => ({
      url: `${SITE_URL}/product/${p.slug}/`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.85,
    })),
  ];
}
