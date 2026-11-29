// The File System Route at `src/pages/blogs/{MarkdownRemark.frontmatter__slug}.js`
// matches every MarkdownRemark node, including content outside `content_data/blogs`
// (news, about, research, ...). Those nodes have no `frontmatter.slug`, so they all
// collapse into a single `/blogs/null/` page. Drop it.
exports.onCreatePage = ({ page, actions }) => {
  if (page.path === "/blogs/null/") {
    actions.deletePage(page);
  }
};

// Scholar expects the full-text PDF next to its abstract page. Copy the
// existing source at build time so both URLs serve the same file.
exports.onPostBuild = async () => {
  const { copyFile } = require("node:fs/promises");
  const { join } = require("node:path");
  const filename = "202505-CAMP-Wen-npjComputMat.pdf";

  await copyFile(
    join(__dirname, "src", "content_data", "papers", filename),
    join(__dirname, "public", "publications", "cartesian-atomic-moment", filename)
  );
};
