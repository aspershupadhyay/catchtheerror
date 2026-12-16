import type { MetadataRoute } from "next";
import { absolute } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  // the studio is for the people who write the library; keep it out of search
  return { rules: [{ userAgent: "*", allow: "/", disallow: "/admin" }], sitemap: absolute("/sitemap.xml"), host: absolute("/") };
}
