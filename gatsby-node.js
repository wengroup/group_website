// The File System Route at `src/pages/blogs/{MarkdownRemark.frontmatter__slug}.js`
// matches every MarkdownRemark node, including content outside `content_data/blogs`
// (news, about, research, ...). Those nodes have no `frontmatter.slug`, so they all
// collapse into a single `/blogs/null/` page. Drop it.
exports.onCreatePage = ({ page, actions }) => {
  if (page.path === "/blogs/null/") {
    actions.deletePage(page);
  }
};

exports.createResolvers = ({ createResolvers }) => {
  const { publicationPdfUrl } = require("./scripts/publication-urls");

  createResolvers({
    Reference: {
      publicationPdfUrl: { type: "String", resolve: publicationPdfUrl },
    },
  });
};

// Generate Scholar pages after Gatsby renders the existing site.
exports.onPostBuild = buildPublicationPages;

// Resolve each download against the current bibliography so Gatsby develop
// serves new or edited PDFs without copying them at startup.
exports.onCreateDevServer = ({ app, getNodesByType }) => {
  const { join } = require("node:path");
  const { publicationPdfUrl } = require("./scripts/publication-urls");
  const contentDirectory = join(__dirname, "src", "content_data");

  app.get(/^\/publications\/[^/]+\/[^/]+\.pdf$/i, (request, response, next) => {
    const reference = getNodesByType("Reference").find(
      (paper) => publicationPdfUrl(paper) === request.path,
    );
    if (!reference) return next();

    response.set("Cache-Control", "no-store");
    return response.sendFile(reference.file, { root: contentDirectory });
  });
};

async function buildPublicationPages({ getNodesByType, reporter }) {
  const { join } = require("node:path");
  const generate = require("./scripts/build-publication-pages");

  await generate(
    getNodesByType("Reference"),
    join(__dirname, "public"),
    reporter,
  );
}
