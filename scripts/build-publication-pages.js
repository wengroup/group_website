const { copyFile, mkdir, writeFile } = require("node:fs/promises");
const { basename, join } = require("node:path");
const abstracts = require("../src/data/publication-abstracts.json");
const { siteMetadata } = require("../gatsby-config");
const { publicationPath } = require("./publication-urls");
const authorOverrides = {
  // The PDF and IEEE byline use a different order from the display bibliography.
  kurniawan2022extending: [
    "Yonatan Kurniawan",
    "Mark K. Transtrum",
    "Ryan S. Elliott",
    "Cody L. Petrie",
    "Ellad B. Tadmor",
    "Daniel S. Karls",
    "Mingjian Wen",
  ],
};

async function buildPublicationPages(references, publicDirectory, reporter) {
  const siteUrl = new URL(siteMetadata.siteUrl);
  const entries = references.filter(({ file }) => file);
  const urls = await Promise.all(
    entries.map(async (reference) => {
      const { key, file, title } = reference;
      const abstract = abstracts[key];
      // papers.bib stores display names separated by commas and a final "and".
      const authors = authorOverrides[key] || reference.author?.split(/,\s+|\s+and\s+/);
      const path = publicationPath(key);
      const url = new URL(path, siteUrl);
      const directory = join(publicDirectory, path);
      const pdf = basename(file);
      await mkdir(directory, { recursive: true });
      await copyFile(
        join(__dirname, "../src/content_data", file),
        join(directory, pdf),
      );
      if (!abstract) {
        reporter.warn(
          `Skipping Scholar page for ${key}: add its abstract to publication-abstracts.json.`,
        );
        return null;
      }
      if (!title || !authors?.length || !/^\d{4}$/.test(reference.year)) {
        throw new Error(`Incomplete Scholar metadata for ${key}`);
      }
      await writeFile(
        join(directory, "index.html"),
        renderPaper(reference, authors, abstract, url, pdf),
      );
      return url.href;
    }),
  );

  const locations = urls
    .filter(Boolean)
    .sort()
    .map((url) => `  <url><loc>${escapeHtml(url)}</loc></url>`);
  const sitemap =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    locations.join("\n") +
    "\n</urlset>\n";
  await Promise.all([
    writeFile(join(publicDirectory, "scholar-sitemap.xml"), sitemap),
    writeFile(
      join(publicDirectory, "robots.txt"),
      `User-agent: *\nDisallow:\n\nSitemap: ${new URL("/scholar-sitemap.xml", siteUrl)}\n`,
    ),
  ]);
}

function renderPaper(paper, authors, abstract, url, pdf) {
  const conference = paper.entry_type === "inproceedings";
  const venue = paper.booktitle || paper.journal;
  const [firstPage, lastPage] = (paper.pages || "").split(/\s*[-–—]+\s*/);
  const pdfUrl = new URL(encodeURIComponent(pdf), url);
  const tags = [
    ["title", paper.title],
    ...authors.map((author) => ["author", author]),
    ["publication_date", paper.year],
    [conference ? "conference_title" : "journal_title", venue],
    ["volume", paper.volume],
    ["issue", paper.number],
    ["firstpage", firstPage],
    ["lastpage", lastPage],
    ["doi", paper.doi],
    ["pdf_url", pdfUrl.href],
  ]
    .filter(([, value]) => value)
    .map(
      ([name, value]) =>
        `  <meta name="citation_${name}" content="${escapeHtml(value)}">`,
    )
    .join("\n");

  const publisher = paper.doi
    ? ` · <a href="${escapeHtml("https://doi.org/" + paper.doi)}">Publisher</a>`
    : "";
  const citation = [paper.volume, paper.pages].filter(Boolean).join(", ");
  const title = escapeHtml(paper.title);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <link rel="canonical" href="${escapeHtml(url.href)}">
${tags}
  <style>
    body { font: 1rem/1.6 system-ui, sans-serif; max-width: 48rem; margin: 2rem auto; padding: 0 1rem; }
    h1 { line-height: 1.2; }
  </style>
</head>
<body>
  <main>
    <article>
      <h1>${title}</h1>
      <p>${escapeHtml(authors.join(", "))}</p>
      <p><cite>${escapeHtml(venue || "")}</cite> ${escapeHtml(citation)} (${escapeHtml(paper.year)})</p>
      <h2>Abstract</h2>
      <p>${escapeHtml(abstract)}</p>
      <p><a href="./${encodeURIComponent(pdf)}">Full text (PDF)</a>${publisher}</p>
    </article>
    <p><a href="/publications/">Wen Group publications</a></p>
  </main>
</body>
</html>
`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

module.exports = buildPublicationPages;
