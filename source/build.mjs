import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { editions } from './editions.mjs';
import { constrictor } from './constrictor.mjs';

const output = fileURLToPath(new URL('../', import.meta.url));
const [layout, cover] = (await readFile(new URL('./page.html', import.meta.url), 'utf8')).split('<!-- HOME -->');
const chapters = [
  'shelter', 'energy', 'woodworking', 'clothing', 'mobility', 'heating', 'brewing-alcohol',
  'computers', 'eating', 'communications', 'health', 'money', 'fun', 'knots',
];
const topics = {
  'energy/minimal-solar': { anchor: 'minimal-solar', label: 'solar', summary: 'solarOutline' },
  'computers/cryptography': { anchor: 'cryptography', label: 'crypto', summary: 'cryptoOutline' },
  'knots/constrictor': { anchor: 'constrictor', label: 'title', summary: 'summary' },
};
const routes = ['', ...chapters, ...Object.keys(topics)];
const folio = (index) => String(index + 1).padStart(2, '0');

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

function render(template, values) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!Object.hasOwn(values, key)) throw new Error(`Missing template value: ${key}`);
    return values[key];
  });
}

function pathFor(locale, route) {
  return [locale === 'en' ? '' : locale, route].filter(Boolean).join('/');
}

function renderPage(locale, route, edition) {
  const path = pathFor(locale, route);
  const root = '../'.repeat(path.split('/').filter(Boolean).length) || './';
  const href = (destination, language = locale) => {
    const target = pathFor(language, destination);
    return `${root}${target ? `${target}/` : ''}`;
  };
  const knot = constrictor[locale];
  const strings = { ...edition, ...knot };
  const text = (key) => escapeHtml(strings[key]);
  const [category] = route.split('/');
  const chapterIndex = chapters.indexOf(category);
  const chapterTitle = category ? escapeHtml(edition.chapters[chapterIndex][0]) : '';
  const topic = topics[route];
  const title = topic ? text(topic.label) : chapterTitle || `${text('coverLead')} ${text('coverEmphasis')}`;
  const chapterLabel = (index) => `${text('chapter')} ${folio(index)}`;
  const childOf = (chapter) => Object.entries(topics).find(([destination]) => destination.startsWith(`${chapter}/`));

  function railEntry(destination, label, number, className = '') {
    const current = route === destination ? ' aria-current="page"' : '';
    return `<a href="${href(destination)}" class="rail-entry ${className}"${current}><span class="folio" aria-hidden="true">${number}</span>${label}</a>`;
  }

  const navigation = `${railEntry('', text('preface'), '↳', 'rail-preface')}<ol>${chapters.map((chapter, index) => {
    const child = childOf(chapter);
    const subentry = child ? railEntry(child[0], text(child[1].label), '↳', 'rail-topic') : '';
    return `<li>${railEntry(chapter, escapeHtml(edition.chapters[index][0]), folio(index))}${subentry}</li>`;
  }).join('\n')}</ol>`;

  const languageLinks = [
    ['latin', ['en', 'es', 'fr', 'pt-br']],
    ['cyrillic', ['ru']],
  ].map(([script, languages]) => `<div class="language-group">
    <p>${text(script)}</p>
    <ul>${languages.map((language) => {
      const { name, lang = language } = editions[language];
      const current = locale === language ? ' aria-current="page"' : '';
      return `<li><a href="${href(route, language)}" hreflang="${lang}" lang="${lang}"${current}>${name}</a></li>`;
    }).join('\n')}</ul>
  </div>`).join('\n');

  function shareHeading(label, heading, id, destination, level) {
    return `<header class="chapter-heading" data-share-url="${href(destination)}">
      <div><p class="eyebrow">${label}</p><h${level} id="${id}">${heading}</h${level}></div>
    </header>`;
  }

  function topicCard(destination, item, level) {
    const number = folio(chapters.indexOf(destination.split('/')[0]));
    const label = destination === 'knots/constrictor' ? text('fieldArticle') : `${number}.01`;
    return `<section id="${item.anchor}" class="topic" aria-labelledby="${item.anchor}-title">
      ${shareHeading(label, `<a href="${href(destination)}">${text(item.label)} <span aria-hidden="true">↗</span></a>`,
        `${item.anchor}-title`, destination, level)}
      <p>${text(item.summary)}</p>
    </section>`;
  }

  function homePage() {
    const chapterCards = chapters.map((chapter, index) => {
      const child = childOf(chapter);
      const [label, summary] = edition.chapters[index].map(escapeHtml);
      return `<article id="${chapter}" class="chapter" aria-labelledby="${chapter}-title">
        ${shareHeading(chapterLabel(index), `<a href="${href(chapter)}">${label} <span aria-hidden="true">↗</span></a>`, `${chapter}-title`, chapter, 3)}
        <p>${summary}</p>
        ${child ? topicCard(...child, 4) : ''}
      </article>`;
    }).join('\n');

    return render(cover, {
      ...labels, chapterIndex: chapterCards, energy: escapeHtml(edition.chapters[1][0]),
      solarRoute: href('energy/minimal-solar'),
    });
  }

  function readingPage() {
    const parent = topic ? `<li><a href="${href(category)}">${chapterTitle}</a></li>` : '';
    const content = route === 'knots/constrictor' ? knotArticle(knot, root) : '';
    const child = childOf(route);
    const summary = topic ? text(topic.summary) : escapeHtml(edition.chapters[chapterIndex][1]);
    return `<nav class="breadcrumbs" aria-label="${text('breadcrumb')}"><ol>
      <li><a href="${href('')}">${text('preface')}</a></li>
      ${parent}
      <li aria-current="page">${title}</li>
    </ol></nav>
    <article class="reading-page" id="${topic?.anchor ?? route}" aria-labelledby="page-title">
      ${shareHeading(topic ? `${folio(chapterIndex)}.01` : chapterLabel(chapterIndex), title, 'page-title', route, 1)}
      <p class="reading-lead">${summary}</p>
      ${content || (child ? topicCard(...child, 2) : `<p class="eyebrow outline-note">${text('outline')}</p>`)}
    </article>`;
  }

  const labels = Object.fromEntries(Object.entries(edition).filter(([, value]) => typeof value === 'string')
    .map(([key, value]) => [key, escapeHtml(value)]));
  return render(layout, {
    ...labels, lang: edition.lang ?? locale, root, home: href(''), title,
    description: topic ? text(topic.summary) : text('coverDescription'),
    navigation, languageLinks, body: route ? readingPage() : homePage(),
    alternates: Object.keys(editions).map((language) =>
      `<link rel="alternate" hreflang="${editions[language].lang ?? language}" href="${href(route, language)}">`).join('\n  '),
  });
}

function knotArticle(article, root) {
  const asset = `${root}assets/knots/constrictor`;
  const steps = article.steps.map(([title, description], index) => `<li>
    <img src="${asset}-${index + 1}.jpg" alt="" width="400" height="400">
    <div class="step-copy">
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(description)}</p>
    </div>
  </li>`).join('\n');
  return `<section class="reading-section">
    <h2>${escapeHtml(article.kitTitle)}</h2>
    <p>${escapeHtml(article.kit)}</p>
  </section>
  <section class="reading-section" id="steps">
    <h2>${escapeHtml(article.stepsTitle)}</h2>
    <details class="knot-animation" data-animation="${asset}.gif">
      <summary>${escapeHtml(article.animation)}</summary>
      <a href="${asset}.gif">GIF</a>
    </details>
    <ol class="knot-steps">${steps}</ol>
  </section>
  <section class="reading-section">
    <h2>${escapeHtml(article.checksTitle)}</h2>
    <p>${escapeHtml(article.checks)}</p>
  </section>
  <section class="reading-section">
    <h2>${escapeHtml(article.releaseTitle)}</h2>
    <p>${escapeHtml(article.release)}</p>
  </section>
  <footer class="references">
    <p><a href="https://www.animatedknots.com/constrictor-knot-rope-end-method">${escapeHtml(article.reference)}: Animated Knots</a></p>
    <p><a href="https://commons.wikimedia.org/wiki/File:Constrictor-ABOK-1249.jpg">${escapeHtml(article.images)}</a>
      <a href="https://creativecommons.org/licenses/by-sa/2.5/">CC BY-SA 2.5</a></p>
  </footer>`;
}

await Promise.all(Object.entries(editions).flatMap(([locale, edition]) => routes.map(async (route) => {
  const target = join(output, pathFor(locale, route), 'index.html');
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, renderPage(locale, route, edition));
})));

console.log(`Built ${routes.length} routes in ${Object.keys(editions).length} languages.`);
