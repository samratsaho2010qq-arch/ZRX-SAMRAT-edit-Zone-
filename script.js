
// =====================================
// ZRX SAMRAT Edit Zone - script.js
// Homepage: Latest 2 VN + Latest 3 Others
// =====================================


// 1. Hamburger Navigation
const menu = document.querySelector('.hamburger');
const nav = document.querySelector('.header nav');

if (menu && nav) {
  menu.setAttribute('aria-expanded', 'false');
  menu.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      nav.classList.remove('open');
      menu.setAttribute('aria-expanded', 'false');
    });
  });
}


// 2. Copy Prompt Button
const copy = document.querySelector('.copy');

if (copy) {
  copy.addEventListener('click', async () => {
    const text = copy.dataset.copy || '';

    try {
      await navigator.clipboard.writeText(text);
      const old = copy.textContent;
      copy.textContent = '✓ Copied!';
      setTimeout(() => copy.textContent = old, 1400);
    } catch (error) {
      copy.textContent = 'Copy unavailable';
    }
  });
}


// Common Image Path Helper
function imagePath(path, folder = '') {
  if (!path) return '';

  if (/^(https?:)?\/\//i.test(path) || path.startsWith('/')) {
    return path;
  }

  if (path.startsWith('prompts/') || path.startsWith('assets/')) {
    return './' + path;
  }

  return './' + folder + path;
}


// Common Card Style
function makeCard() {
  const card = document.createElement('article');

  card.style.cssText = `
    padding:14px;
    border-radius:14px;
    background:#20152b;
    color:#fff;
    border:1px solid #e8a64a;
    overflow:hidden;
  `;

  return card;
}


// Common Image Style
function makeImage(src, alt, height = '190px') {
  const img = document.createElement('img');

  img.src = src;
  img.alt = alt;
  img.loading = 'lazy';

  img.style.cssText = `
    display:block;
    width:100%;
    height:${height};
    object-fit:contain;
    border-radius:9px;
    background:#111;
    margin-bottom:12px;
  `;

  img.onerror = () => {
    img.style.display = 'none';
  };

  return img;
}


// 3. Photo Editing Gallery - Latest 3
async function loadPhotoGallery() {
  const box = document.getElementById('home-photo-gallery');
  if (!box) return;

  try {
    const response = await fetch(
      './prompts/gallery-manifest.json?cache=' + Date.now()
    );

    if (!response.ok) throw new Error('Gallery manifest unavailable');

    const items = await response.json();

    box.innerHTML = '';

    if (!Array.isArray(items) || items.length === 0) {
      box.textContent = 'No photo edits uploaded yet.';
      return;
    }

    items.slice().reverse().slice(0, 3).forEach(item => {
      if (!item || !item.image) return;

      const card = makeCard();

      const img = makeImage(
        imagePath(item.image, 'prompts/'),
        item.title || 'Photo Editing',
        '210px'
      );

      const title = document.createElement('h3');
      title.textContent = item.title || 'Photo Editing';

      card.append(img, title);
      box.appendChild(card);
    });

  } catch (error) {
    console.error('Photo Gallery Error:', error);
    box.textContent = 'Photo gallery could not load.';
  }
}


// 4. AI Photo Editing Prompts - Latest 2
async function loadPromptGallery() {
  const box = document.getElementById('home-prompts');
  if (!box) return;

  try {
    const response = await fetch(
      './prompts/manifest.json?cache=' + Date.now()
    );

    if (!response.ok) throw new Error('Prompt manifest unavailable');

    const prompts = await response.json();

    box.innerHTML = '';

    if (!Array.isArray(prompts) || prompts.length === 0) {
      box.textContent = 'No prompts added yet.';
      return;
    }

    prompts.slice().reverse().slice(0, 2).forEach(prompt => {
      if (!prompt || !prompt.title || !prompt.file) return;

      const card = makeCard();
      card.classList.add('resource-card', 'prompt-resource-card');

      if (prompt.image) {
        card.appendChild(
          makeImage(
            imagePath(prompt.image, 'prompts/'),
            prompt.title,
            '260px'
          )
        );
      }

      const title = document.createElement('h3');
      title.textContent = prompt.title;

      const description = document.createElement('p');
      description.textContent = prompt.description || '';

      const link = document.createElement('a');
      link.href = './prompts/' + prompt.file;
      link.textContent = 'View Prompt & How to Use →';
      link.className = 'resource-detail-link';


      card.append(title, description, link);
      box.appendChild(card);
    });

  } catch (error) {
    console.error('Prompt Gallery Error:', error);
    box.textContent = 'Prompts could not load.';
  }
}


// 5. Photo Editing Codes - Latest 2
// Newest GitHub upload/commit appears first.
async function loadPhotoCodesGallery() {
  const box = document.getElementById('home-codes');
  if (!box) return;

  const owner = 'samratsaho2010qq-arch';
  const repo = 'ZRX-SAMRAT-edit-Zone-';
  const folder = 'photo-codes/images';

  try {
    const apiURL =
      `https://api.github.com/repos/${owner}/${repo}/contents/${folder}?ref=main`;

    const response = await fetch(apiURL, {
      headers: {
        Accept: 'application/vnd.github+json'
      }
    });

    if (!response.ok) throw new Error('Photo codes unavailable');

    const files = await response.json();

    const images = files.filter(file =>
      file.type === 'file' &&
      /\.(png|jpe?g|webp|gif)$/i.test(file.name)
    );

    // Get the latest commit date for each image.
    await Promise.all(images.map(async file => {
      try {
        const commitURL =
          `https://api.github.com/repos/${owner}/${repo}/commits?path=${encodeURIComponent(file.path)}&per_page=1`;

        const commitResponse = await fetch(commitURL, {
          headers: {
            Accept: 'application/vnd.github+json'
          }
        });

        if (!commitResponse.ok) {
          file.uploadedAt = '';
          return;
        }

        const commits = await commitResponse.json();

        file.uploadedAt =
          commits[0]?.commit?.committer?.date ||
          commits[0]?.commit?.author?.date ||
          '';

      } catch (error) {
        file.uploadedAt = '';
      }
    }));

    // Newest commit first. Filename is used if dates are equal or unavailable.
    images.sort((a, b) => {
      const dateA = Date.parse(a.uploadedAt) || 0;
      const dateB = Date.parse(b.uploadedAt) || 0;

      return dateB - dateA ||
        b.name.localeCompare(a.name);
    });

    const latestImages = images.slice(0, 2);

    box.innerHTML = '';

    if (latestImages.length === 0) {
      box.textContent = 'No photo codes uploaded yet.';
      return;
    }

    latestImages.forEach(file => {
      const filename = file.name.replace(/\.[^.]+$/, '');
      const codeName = '/' + filename.toUpperCase();

      const card = makeCard();
      card.classList.add('resource-card', 'code-resource-card');

      const imageLink = document.createElement('a');
      imageLink.href = file.download_url;
      imageLink.target = '_blank';
      imageLink.rel = 'noopener';

      imageLink.appendChild(
        makeImage(file.download_url, codeName, '210px')
      );

      const title = document.createElement('h3');
      title.textContent = codeName;
      title.style.textAlign = 'center';

      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = '📋 Copy Code';

      button.style.cssText = `
        display:block;
        width:100%;
        padding:12px;
        border:0;
        border-radius:8px;
        background:#e8a64a;
        color:#20152b;
        font-weight:bold;
        font-size:15px;
        cursor:pointer;
      `;

      button.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(codeName);
          button.textContent = '✓ Copied!';
        } catch (error) {
          button.textContent = codeName;
        }

        setTimeout(() => {
          button.textContent = '📋 Copy Code';
        }, 1600);
      });

      card.append(imageLink, title, button);
      box.appendChild(card);
    });

  } catch (error) {
    console.error('Photo Codes Error:', error);
    box.textContent = 'Photo codes could not load.';
  }
}


// 6. VN Templates - Latest 2
// Preview only; QR appears on details page.
async function loadVNImages() {
  const box = document.getElementById('vn-gallery');
  if (!box) return;

  const owner = 'samratsaho2010qq-arch';
  const repo = 'ZRX-SAMRAT-edit-Zone-';
  const folder = 'assets/vn';

  try {
    const apiURL =
      `https://api.github.com/repos/${owner}/${repo}/contents/${folder}?ref=main`;

    const response = await fetch(apiURL, {
      headers: {
        Accept: 'application/vnd.github+json'
      }
    });

    if (!response.ok) throw new Error('VN folder unavailable');

    const files = await response.json();

    const imageFiles = files.filter(file =>
      file.type === 'file' &&
      /\.(png|jpe?g|webp|gif)$/i.test(file.name)
    );

    box.innerHTML = '';

    if (imageFiles.length === 0) {
      box.textContent = 'No VN templates uploaded yet.';
      return;
    }

    const groups = {};

    imageFiles.forEach(file => {
      const originalName = file.name.replace(/\.[^.]+$/, '');
      const isPreview = /[-_]preview$/i.test(originalName);
      const isQR = /[-_]qr$/i.test(originalName);
      const title = originalName.replace(/[-_](preview|qr)$/i, '');
      const key = title.toLowerCase();

      if (!groups[key]) {
        groups[key] = {
          title,
          preview: null,
          qr: null
        };
      }

      if (isPreview) groups[key].preview = file;
      else if (isQR) groups[key].qr = file;
      else groups[key].qr = file;
    });

    const items = Object.values(groups).filter(item => item.preview);

    // Find latest commit date for each preview image.
    await Promise.all(items.map(async item => {
      try {
        const url =
          `https://api.github.com/repos/${owner}/${repo}/commits?path=${encodeURIComponent(item.preview.path)}&per_page=1`;

        const res = await fetch(url, {
          headers: {
            Accept: 'application/vnd.github+json'
          }
        });

        const commits = res.ok ? await res.json() : [];

        item.uploadedAt =
          commits[0]?.commit?.committer?.date ||
          commits[0]?.commit?.author?.date ||
          '';

      } catch (error) {
        item.uploadedAt = '';
      }
    }));

    items.sort((a, b) => {
      const dateA = Date.parse(a.uploadedAt) || 0;
      const dateB = Date.parse(b.uploadedAt) || 0;

      return dateB - dateA ||
        b.title.localeCompare(a.title);
    });

    const latestItems = items.slice(0, 2);

    if (latestItems.length === 0) {
      box.textContent = 'No VN preview images found. Add files ending with -preview.';
      return;
    }

    latestItems.forEach(item => {
      const card = makeCard();
      card.classList.add('vn-home-card');
      card.style.padding = '10px';

      const link = document.createElement('a');
      link.className = 'vn-preview-link';
      link.href =
        './vn-template.html?template=' +
        encodeURIComponent(item.title);

      link.setAttribute(
        'aria-label',
        'Open ' + item.title + ' VN template details'
      );

      const img = makeImage(
        item.preview.download_url,
        item.title + ' VN Template Preview',
        '260px'
      );

      img.style.marginBottom = '0';
      link.appendChild(img);

      const title = document.createElement('h3');
      title.textContent =
        item.title.replace(/[-_]/g, ' ') || 'VN Template';

      title.style.cssText =
        'text-align:center;margin:10px 0 2px;color:#ffd27a;font-size:17px;';

      card.append(link, title);
      box.appendChild(card);
    });

  } catch (error) {
    console.error('VN Gallery Error:', error);
    box.textContent = 'VN templates could not load.';
  }
}



// 8. Welcome Popup - show on every fresh website entry
(function setupWelcomePopup() {
  const modal = document.getElementById('welcome-modal');
  const close = document.getElementById('welcome-close');
  const enter = document.getElementById('welcome-enter');
  if (!modal || !close || !enter) return;

  function hideWelcome() {
    modal.classList.add('welcome-hidden');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('welcome-open');
  }

  document.body.classList.add('welcome-open');
  close.addEventListener('click', hideWelcome);
  enter.addEventListener('click', hideWelcome);
  modal.addEventListener('click', event => {
    if (event.target === modal) hideWelcome();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !modal.classList.contains('welcome-hidden')) hideWelcome();
  });
})();

// 7. Start Homepage Galleries
loadPhotoGallery();
loadPromptGallery();
loadPhotoCodesGallery();
loadVNImages();
        


// 9. Homepage live search across visible resources and feature sections
(function setupSiteSearch() {
  const input = document.getElementById('site-search-input');
  const clear = document.getElementById('site-search-clear');
  const status = document.getElementById('site-search-status');
  if (!input || !status) return;
  function runSearch() {
    const query = input.value.trim().toLocaleLowerCase();
    let shown = 0;
    const targets = Array.from(document.querySelectorAll('.feature, .update, .resource-card, .code-resource-card, .vn-home-card, .gallery-grid > *'));
    targets.forEach(card => {
      const haystack = (card.innerText || '') + ' ' + (card.querySelector('img')?.alt || '');
      const match = !query || haystack.toLocaleLowerCase().includes(query);
      card.hidden = !match;
      if (match) shown++;
    });
    status.textContent = query
      ? (shown ? `${shown}টি মিল পাওয়া গেছে।` : 'কোনো মিল পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজুন।')
      : 'কোনো কিছু খুঁজতে উপরের বক্সে লিখুন।';
    if (query) document.querySelector('.site-search-section')?.scrollIntoView({behavior:'smooth', block:'nearest'});
  }
  input.addEventListener('input', runSearch);
  clear?.addEventListener('click', () => { input.value = ''; runSearch(); input.focus(); });
})();
