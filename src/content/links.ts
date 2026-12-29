// Apps and games promoted on /links, in display order. The first one gets the
// green button. To add one: put a square icon (192px or larger) in
// public/assets/images/apps and list only the places it can really be downloaded.
// Social profiles live in profile.ts (`socials`).

import identity from "./identity.json";
export interface PromotedApp {
  ar: string;
  name: string;
  line: string;
  icon: string;
  get: {
    appStore?: string;
    googlePlay?: string;
    /** Direct file, e.g. an .apk or .dmg. */
    download?: string;
  };
}

export const apps: PromotedApp[] = [
  {
    name: "suuuperXO",
    line: "Nine small boards. Your move decides where your opponent plays next.",
    ar: "تسع لوحات صغيرة. نقلتك تحدّد أين سيلعب خصمك.",
    icon: "/assets/images/apps/suuuperxo.webp",
    get: { appStore: identity.apple },
  },
];
