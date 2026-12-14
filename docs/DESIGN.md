# Bootstrappers design guide

Bootstrappers is a field guide for living free. It should read like a book, open quickly on a phone, and be easy for another person to copy and keep online.

## Run and publish

- From the project root, run `npx serve .` and open `http://localhost:3000/`. This also works without internet once `serve` is installed; `python3 -m http.server 3000` is an alternative.
- Individual `index.html` files can also be opened directly offline. Use a local server for directory links when JavaScript is disabled.
- To publish, copy the generated `index.html`, the chapter and locale directories, and `assets/` to any static host that serves `index.html` for directory URLs. Relative URLs work under a subdirectory. There are no runtime packages, CDNs, or remote fonts.
- To edit the guide, run `npm ci` and `npm run build`. `source/build.mjs` renders the HTML and the local Tailwind CLI compiles CSS. `npm run dev` watches CSS; rerun the build when changing content or page templates. The generated HTML and CSS ship with the guide so readers and mirrors do not need Node.

## Book structure

The cover and preface introduce the project, the table of contents follows numbered book order, and the cover’s **Start reading** link points to **Energy → Minimal solar setup** as the first practical entry. On narrow screens, JavaScript folds the contents into a disclosure; without JavaScript the contents remain visible.

Each chapter has a directory index, such as `/knots/`, and articles have their own index below it, such as `/knots/constrictor/`. Share controls copy the page’s clean URL on the current mirror. Fragments are still used for jumps within a page and older links into the home outline. Opening a shared URL works without JavaScript.

The home page preserves book order and prints the chapter outline. Use **Print / PDF** on a chapter or article to save that page, including the static knot illustrations. EPUB and a combined PDF of all article pages are future exports.

The footer lists all five editions in their own languages and links to the current page in each edition. English uses unprefixed paths; the others use `/es/`, `/fr/`, `/ru/`, and `/pt-br/`. Edit translated guide copy in `source/editions.mjs` and the first article in `source/constrictor.mjs`. Native cross-page view transitions and smooth in-page scrolling are enabled only when reduced motion is not requested.

## Visual language

- **Paper and pine:** warm paper, charcoal text, deep pine, and a restrained lime accent. Color tokens live in `styles.css`.
- **Editorial type:** serif headings, system sans-serif for navigation, monospace folios and marginal labels. Keep body text to a comfortable reading measure.
- **Illustrations:** add manually produced files to `assets/` when they are ready. Use `<figure>` with alt text and a caption where useful. The cover's contour lines are decorative and hidden from assistive technology. The constrictor article uses four cropped frames and a one-pass GIF adapted from [David J. Fred’s photographs](https://commons.wikimedia.org/wiki/File:Constrictor-ABOK-1249.jpg), under [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/).
- **Interaction:** prefer real links and headings. JavaScript only enhances the rail, sharing, and the print shortcut. Keep visible keyboard focus and avoid motion for readers who request reduced motion.

## Editing chapters

The Constrictor Knot is the first full article; the other chapters are outlines. When material is ready, keep the reader-facing order consistent: objective, prerequisites, steps, and illustrations or references where useful. Introduce a topic once and cross-link from related chapters. Keep UI labels, prose, and artwork captions as text so translated editions can preserve the same URLs, fragment IDs, and structure.
