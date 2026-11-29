const { basename } = require("node:path");

function publicationPath(key) {
  const slug = key === "wen2025cartesian" ? "cartesian-atomic-moment" : key;
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`Invalid publication key: ${key}`);
  }
  return `/publications/${slug}/`;
}

function publicationPdfUrl({ key, file }) {
  return file
    ? publicationPath(key) + encodeURIComponent(basename(file))
    : null;
}

module.exports = { publicationPath, publicationPdfUrl };
