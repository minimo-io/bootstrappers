const contents = document.querySelector('.contents');
const narrowScreen = window.matchMedia('(max-width: 760px)');

function setContentsForScreen() {
  contents.open = !narrowScreen.matches;
}

setContentsForScreen();
narrowScreen.addEventListener('change', setContentsForScreen);

contents.addEventListener('click', (event) => {
  const link = event.target.closest('nav a');
  if (link && narrowScreen.matches && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    contents.open = false;
  }
});

// Local files need an explicit index filename; HTTP hosts resolve the directory.
const localFile = window.location.protocol === 'file:';
if (localFile) {
  for (const link of document.querySelectorAll('a[href$="/"]')) {
    if (link.protocol === 'file:') link.pathname += 'index.html';
  }
}

const printButton = document.querySelector('[data-print]');
printButton.hidden = false;
printButton.addEventListener('click', () => window.print());

const shareTemplate = document.querySelector('#share-control');
const shareStatus = document.querySelector('[data-share-status]');
const shareDialog = document.querySelector('.share-dialog');
const shareField = document.querySelector('#share-link');

for (const heading of document.querySelectorAll('[data-share-url]')) {
  const button = shareTemplate.content.firstElementChild.cloneNode(true);
  const label = button.querySelector('span');
  const title = heading.querySelector('h1, h2, h3, h4').textContent.replace(/\s*↗$/, '');
  let resetLabel;

  button.setAttribute('aria-label', `${button.dataset.copyLabel}: ${title}`);
  heading.append(button);

  button.addEventListener('click', async () => {
    const url = new URL(heading.dataset.shareUrl, window.location.href);
    if (localFile) url.pathname += 'index.html';

    try {
      await navigator.clipboard.writeText(url.href);
      label.textContent = button.dataset.copiedLabel;
      shareStatus.textContent = button.dataset.copiedLabel;
      window.clearTimeout(resetLabel);
      resetLabel = window.setTimeout(() => {
        label.textContent = button.dataset.copyLabel;
        shareStatus.textContent = '';
      }, 2000);
    } catch {
      shareField.value = url.href;
      shareDialog.showModal();
      shareField.select();
    }
  });
}

for (const animation of document.querySelectorAll('[data-animation]')) {
  let image;
  animation.addEventListener('toggle', () => {
    image?.remove();
    if (!animation.open) return;
    image = new Image(320, 320);
    image.alt = '';
    image.src = animation.dataset.animation;
    animation.append(image);
  });
}
