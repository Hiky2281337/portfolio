import { HtmlBasePlugin } from "@11ty/eleventy";

// Builds the static site into the folder above (06-obrys/), which GitHub Pages serves
// at /portfolio/06-obrys/. HtmlBasePlugin prefixes every root-relative href and src.
export default function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });

  eleventyConfig.addFilter("pad", (n) => String(n).padStart(2, "0"));
  // Stills taken from 720p clips are 1280 px wide; the rest are 1600.
  const small = new Set(["block-site", "block-estate", "block-balconies", "garden-lawn", "garden-pool", "studio-table", "studio-models", "studio-model", "studio-plan"]);
  eleventyConfig.addFilter("srcset", (name) => `/assets/img/${name}-s.webp 800w, /assets/img/${name}-l.webp ${small.has(name) ? 1280 : 1600}w`);
  // For URLs inside data attributes, which HtmlBasePlugin does not rewrite.
  eleventyConfig.addFilter("prefixed", (path) => "/portfolio/06-obrys" + path);
  eleventyConfig.addFilter("img", (name, size = "l") => `/assets/img/${name}-${size}.webp`);
  eleventyConfig.addFilter("nextOf", (list, slug) => {
    const i = list.findIndex((p) => p.slug === slug);
    return list[(i + 1) % list.length];
  });

  return {
    dir: { input: "src", output: "..", includes: "_includes", data: "_data" },
    pathPrefix: "/portfolio/06-obrys/",
    templateFormats: ["njk"],
    htmlTemplateEngine: "njk",
  };
}
