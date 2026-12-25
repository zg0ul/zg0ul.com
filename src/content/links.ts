// Apps and games promoted on /links, in display order. The first one gets the
// green button. To add one: put a square icon (192px or larger) in
// public/assets/images/apps and list only the places it can really be downloaded.
// Social profiles live in profile.ts (`socials`).

export interface PromotedApp {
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
    line: "Nine little tic-tac-toe boards, one big game. Play a bot, a friend beside you or a friend online.",
    icon: "/assets/images/apps/suuuperxo.webp",
    get: { appStore: "https://apps.apple.com/app/id6846118685" },
  },
];
