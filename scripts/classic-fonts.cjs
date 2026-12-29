/* eslint-disable @typescript-eslint/no-require-imports */
// Feed next/font the existing Latin subsets locally, including on a clean checkout.
const path = require("node:path");
const families = {
  "Chakra Petch": { normal: [400, 500, 600, 700] },
  "Bai Jamjuree": { italic: [400, 600], normal: [400, 600] },
  "Geist Mono": { normal: ["100 900"] },
};
const range =
  "U+??,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+304,U+308,U+329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
module.exports = new Proxy(
  {},
  {
    get(_, key) {
      if (typeof key !== "string" || !key.startsWith("https:"))
        return undefined;
      const family = new URL(key).searchParams.get("family").split(":")[0];
      const styles = families[family];
      if (!styles) throw new Error("Missing local font for " + family);
      return Object.entries(styles)
        .flatMap(([style, weights]) =>
          weights.map((weight) => {
            const name =
              [family, style, weight]
                .join("-")
                .toLowerCase()
                .replaceAll(" ", "-") + ".woff2";
            const file = path.resolve(__dirname, "fixtures/fonts", name);
            return `/* latin */
@font-face{font-family:${family};font-style:${style};font-weight:${weight};font-display:swap;src: url(${file})format("woff2");unicode-range:${range}}`;
          }),
        )
        .join("\n");
    },
  },
);
