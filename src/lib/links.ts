// The apps and links on /links. Like the case studies, they live in the private
// dashboard. This file knows the shape of its answer and nothing about Next, so
// scripts/check-case-studies.ts can run it directly.
import { CASES_URL, isImagePath, time } from "./case-studies.ts";

export const LINKS_URL = new URL("/public/links", CASES_URL).href;

export interface PromotedApp {
  name: string;
  line: string;
  /** Blank where no Arabic has been written yet. */
  lineAr: string;
  icon: string;
  /** Blank where the app can't be downloaded. */
  appStore: string;
  googlePlay: string;
  /** Direct file, e.g. an .apk or .dmg. */
  download: string;
}
export interface PlainLink {
  label: string;
  labelAr: string;
  url: string;
}
export interface LinksPage {
  version: string;
  apps: PromotedApp[];
  links: PlainLink[];
}

type Check = (v: unknown) => boolean;
const string: Check = (v) => typeof v === "string";
const text: Check = (v) => string(v) && (v as string).trim() !== "";
// These become buttons, so nothing but a web address may pass.
const address: Check = (v) => string(v) && /^https:\/\/\S+$/.test(v as string);
const store: Check = (v) => v === "" || address(v);
const app: Record<keyof PromotedApp, Check> = {
  name: text,
  line: text,
  lineAr: string,
  icon: isImagePath,
  appStore: store,
  googlePlay: store,
  download: store,
};
const link: Record<keyof PlainLink, Check> = {
  label: text,
  labelAr: string,
  url: address,
};
const listOf = (fields: Record<string, Check>, list: unknown) =>
  Array.isArray(list) &&
  list.every(
    (item) =>
      item && Object.entries(fields).every(([name, ok]) => ok(item[name])),
  );

// Anything unexpected throws, and the page keeps its last good version. Empty
// lists are fine: the owner may take everything off.
export function readLinks(answer: unknown): LinksPage {
  const { version, apps, links } = (answer ?? {}) as LinksPage;
  if (!time(version) || !listOf(app, apps) || !listOf(link, links))
    throw new Error("Unexpected links from the dashboard");
  return { version, apps, links };
}

/** The pictures /links shows, by name. */
export const iconNames = ({ apps }: Pick<LinksPage, "apps">) =>
  apps.map(({ icon }) => icon.slice("/case-images/".length));
