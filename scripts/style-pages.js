import { styleRecords } from "../src/fashion/looks.js";
const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
// Pre-render the built-in guides for direct links, link previews and no-JS readers.
// The React client requests current editorial changes from the same API as the home page.
export function guidePages() {
  return {
    name: "ascend-style-pages",
    apply: "build",
    enforce: "post",
    generateBundle(options, bundle) {
      const index = bundle["index.html"];
      if (!index || index.type !== "asset" || typeof index.source !== "string")
        return;
      const template = index.source;
      const links = styleRecords
        .map(
          (r) =>
            '<a href="/styles/' + r.slug + '/">' + escape(r.style) + "</a>",
        )
        .join(" · ");
      const replace = /<div id="root">.*?<\/div>/;
      index.source = template.replace(
        replace,
        '<div id="root"><h1>Ascend</h1><p>Outfits and style guides for Indian men</p>' +
          links +
          "</div>",
      );
      for (const {
        style: title,
        title: look,
        description: copy,
        mistake: warning,
        guideId,
        slug,
      } of styleRecords) {
        const name = escape(title) + " | Men’s style guide | Ascend";
        const content =
          '<div id="root" data-page="guide/' +
          guideId +
          '"><main class="wrap intro"><a href="/">Ascend</a><h1>' +
          escape(title) +
          "</h1><h2>" +
          escape(look) +
          "</h2><p>" +
          escape(copy) +
          "</p><p>" +
          escape(warning) +
          "</p>" +
          links +
          "</main></div>";
        const source = template
          .replace(/<title>.*?<\/title>/, "<title>" + name + "</title>")
          .replace(
            /<meta name="description".*?\/>/,
            '<meta name="description" content="' + escape(copy) + '"/>',
          )
          .replace(
            /<meta property="og:title".*?\/>/,
            '<meta property="og:title" content="' + name + '"/>',
          )
          .replace(
            /<meta property="og:description".*?\/>/,
            '<meta property="og:description" content="' + escape(copy) + '"/>',
          )
          .replace(replace, content);
        this.emitFile({
          type: "asset",
          fileName: "styles/" + slug + "/index.html",
          source,
        });
      }
    },
  };
}
