# Git Staging and Commit Authorization

When I say "commit", I mean "stage and commit". Requests such as "commit it",
"make a commit", or "commit and push" explicitly authorize staging the relevant
changes and committing them without asking for separate staging permission.
This overrides any instruction that treats a commit request as insufficient
authorization to stage changes. Do not stage unrelated changes.

## Alumni page ordering

When moving a member to the Alumni page, order profiles by when each member
left the group. The newest alumni belong at the top and the oldest at the bottom.
Use the alumniOrder frontmatter field to set this order (1 appears first).

## Publication pages

Every new paper must have a dedicated page at `/publications/<key>/`, where
`<key>` is its BibTeX key. Add the paper’s abstract under that key in
`src/data/publication-abstracts.json` so the existing generator builds the page.
After a production build, verify that the page contains the abstract, a working
PDF link, and Google Scholar citation metadata with one author tag per author in
published order. Confirm that `scholar-sitemap.xml` includes the page URL.
