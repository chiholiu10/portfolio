import { fetchContentful } from "@/lib/contentful/client";
import { QUERY } from "@/lib/contentful/queries/PortfolioQuery";
import { sectionIds } from "@/lib/contentful/section-ids";
import type { HomeSections } from "@/lib/content-model";
import { parseHomeSection } from "@/lib/content-model";
import { createServerCache } from "@/lib/server-cache";

type PortfolioSection = NonNullable<HomeSections["portfolio"]["section"]>;

const cachedPortfolioSection = createServerCache<PortfolioSection>(5 * 60_000);

export const loadPortfolioSection = () =>
  cachedPortfolioSection(async () => {
    const data = await fetchContentful(QUERY, { id: sectionIds.portfolio });
    const { section } = parseHomeSection("portfolio", data);
    if (!section) {
      throw new Error("Portfolio content is missing in Contentful");
    }
    return section;
  });
