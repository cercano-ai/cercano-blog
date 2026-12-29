# Cercano Blog

Static Chloroplast site. From source/ with Node 22+, Python 3, Git, and the .NET 8 SDK:

    npm ci
    npm run bootstrap
    npm run preview

Open http://127.0.0.1:8435/. Run `npm run drafts` after edits and reload.
Validate the preview with `python3 scripts/check-links.py .preview`.

Copy an example in source/posts/ to a new lowercase hyphenated Markdown filename.
The filename becomes its URL. Keep draft: true until editorial approval. The
published field is a quoted YYYY-MM-DD date for sorting, not a scheduler.
The newest entry leads the homepage. Optional cover and coverAlt fields control
its illustration. Files in content/assets are always public in the static build.

Set draft: false only on approved articles. Run `npm run build` and `npm run check`.
The Pages workflow publishes source/out/ on pushes to main. The production URL
in source/SiteConfig.yml includes the project path and ends in a slash.
Local previews use the server root. Keep private drafts in source/notes/ (ignored
by Git); draft: true excludes an article from Pages, not the repository. RSS excludes drafts in both modes.

Bootstrap builds a pinned Chloroplast revision with YamlDotNet 17.1.0 in
source/.tools/. Set CHLOROPLAST_SOURCE to a local upstream checkout if needed.
