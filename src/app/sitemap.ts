import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/catalog";
import { db } from "@/lib/db";
import { LANGS, localePath } from "@/lib/i18n";

const origin = "https://www.gilich.jewelry";
const pages = ["/", "/shop", "/about-page", "/contact-page", "/privacy-policy", "/terms-and-conditions"];

async function catalogPaths() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  const [categories, products] = await Promise.all([
    db.category.findMany({ select: { slug: true }, orderBy: { slug: "asc" } }),
    db.product.findMany({
      where: { status: "published" },
      select: { slug: true },
      orderBy: { slug: "asc" },
    }),
  ]);
  return [
    ...categories.map(({ slug }) => "/product-category/" + encodeURIComponent(slug)),
    ...products.map(({ slug }) => "/product/" + encodeURIComponent(slug)),
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = [...pages, ...(await catalogPaths())];
  return paths.flatMap((path) => {
    const languages = {
      en: origin + localePath("en", path),
      ka: origin + localePath("ka-ge", path),
    };
    return LANGS.map((lang) => ({
      url: origin + localePath(lang, path),
      alternates: { languages },
    }));
  });
}
