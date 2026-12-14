# Bootstrappers

Read [the design guide](docs/DESIGN.md) before changing the site.

- Keep the published guide static and usable without JavaScript.
- Preserve published route slugs and legacy chapter IDs; they are part of users' shared links.
- End every page with links to the previous and next pages in the same language, in table-of-contents order. The cover has only Next; the final page has only Previous. When adding or moving a page, update both adjacent pages in each edition.
- Edit the static HTML and `assets/guide.css` directly. The site must open and serve without a build step, Node, or a CDN. Keep the pinned Bootstrap distribution and its license in `assets/`.
- When publishing changed CSS, raise the shared numeric `?v=` in every stylesheet link. `python3 tools/styles-version.py` checks the current revision; `python3 tools/styles-version.py 3` updates all pages to revision 3. This command is optional for editing and serving. Configure public caches to include `v` in the cache key and revalidate HTML so readers get the new links.
- Credit reused material in a compact box by naming the creator, linking to the original, and naming its license. Mention adaptations when the license calls for it.
- Keep chapter outlines brief until field-tested material is ready.
