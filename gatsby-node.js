// The File System Route at `src/pages/blogs/{MarkdownRemark.frontmatter__slug}.js`
// matches every MarkdownRemark node, including content outside `content_data/blogs`
// (news, about, research, ...). Those nodes have no `frontmatter.slug`, so they all
// collapse into a single `/blogs/null/` page. Drop it.
exports.onCreatePage = ({ page, actions }) => {
  if (page.path === "/blogs/null/") {
    actions.deletePage(page);
  }
};

// Generate Scholar pages after Gatsby renders the existing site.
exports.onPostBuild = async ({ getNodesByType, reporter }) => {
  const { join } = require("node:path");
  const buildPublicationPages = require("./scripts/build-publication-pages");

  await buildPublicationPages(
    getNodesByType("Reference"),
    join(__dirname, "public"),
    reporter,
  );
};
