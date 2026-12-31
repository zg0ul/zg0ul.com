import { cache } from "react";
import { readDashboard } from "@/lib/dashboard";
import { LINKS_URL, readLinks, type LinksPage } from "@/lib/links";

export const getLinks = cache(
  async (fresh = false): Promise<Omit<LinksPage, "version">> =>
    process.env.M02_LOCAL === "1"
      ? { apps: [], links: [] }
      : readDashboard(LINKS_URL, readLinks, fresh),
);
