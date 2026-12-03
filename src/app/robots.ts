// robots.txt (Adi, 2026-12-02): the app is "/" alone; the workbench and review pages stay out of
// search. Each of them is noindex already; this keeps crawlers from fetching them at all. No
// sitemap: there's one page.
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/proto", "/system", "/test-screen", "/test-questions"] },
  };
}
