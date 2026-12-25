const reader = document.querySelector('.reader');
const total = Number(reader.dataset.pages);
const lookup = (id) => document.getElementById(id);
const chapterLinks = [...document.querySelectorAll('.toc a')];
const chapterStarts = [...new Set(chapterLinks.map((link) => Number(link.dataset.page)))].sort((a, b) => a - b);
let page = 1;
let layout = 'original';
let zoom = 0;
let textSize = 0;
const normalize = (value) => value.normalize('NFKC').toLowerCase().replace(/\s/g, '');

function currentPage() {
  const match = location.hash.match(/^#p-(\d+)$/);
  return Math.min(total, Math.max(1, match ? Number(match[1]) : 1));
}

function go(number) {
  location.hash = 'p-' + Math.min(total, Math.max(1, number));
}

function setText(target) {
  lookup('page-text').textContent = window.bookText?.[target - 1] || '文本暂时无法读取。可切回原版。';
}

function render() {
  page = currentPage();
  const key = String(page).padStart(3, '0');
  lookup('paper').src = 'pages/' + key + '.webp';
  lookup('paper').alt = '原版第 ' + page + ' 页。可以切换到文字模式阅读提取文字，图表请参考原版。';
  lookup('page').value = page;
  lookup('page-number').textContent = '第 ' + page + ' 页，共 ' + total + ' 页';
  lookup('pdf-page').href = reader.dataset.pdf + '#page=' + page;
  lookup('back').disabled = page <= 1;
  lookup('next').disabled = page >= total;
  const chapter = chapterStarts.findLastIndex((start) => start <= page);
  lookup('chapter-back').disabled = chapter < 1;
  lookup('chapter-next').disabled = chapter >= chapterStarts.length - 1;
  chapterLinks.forEach((link) => {
    if (Number(link.dataset.page) === chapterStarts[chapter]) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  if (layout === 'text') setText(page);
}

function setLayout() {
  layout = lookup('layout').value;
  lookup('original').hidden = layout === 'text';
  lookup('page-text').hidden = layout !== 'text';
  lookup('text-note').hidden = layout !== 'text';
  lookup('smaller').textContent = layout === 'text' ? '缩小字号' : '缩小页面';
  lookup('larger').textContent = layout === 'text' ? '放大字号' : '放大页面';
  if (layout === 'text') setText(page);
}

function adjust(delta) {
  if (layout === 'text') textSize = Math.max(-1, Math.min(7, textSize + delta));
  else zoom = Math.max(0, Math.min(6, zoom + delta));
  reader.style.setProperty('--page-size', 100 + zoom * 22 + '%');
  reader.style.setProperty('--text-size', 1.05 + textSize * .15 + 'rem');
}

lookup('layout').addEventListener('change', setLayout);
lookup('smaller').addEventListener('click', () => adjust(-1));
lookup('larger').addEventListener('click', () => adjust(1));
lookup('back').addEventListener('click', () => go(page - 1));
lookup('next').addEventListener('click', () => go(page + 1));
lookup('chapter-back').addEventListener('click', () => {
  const current = chapterStarts.findLastIndex((start) => start <= page);
  go(chapterStarts[Math.max(0, current - 1)]);
});
lookup('chapter-next').addEventListener('click', () => go(chapterStarts.find((start) => start > page) ?? total));
lookup('jump').addEventListener('submit', (event) => {
  event.preventDefault();
  const number = lookup('page').valueAsNumber;
  if (Number.isInteger(number)) go(number);
});

lookup('find').addEventListener('submit', (event) => {
  event.preventDefault();
  const query = normalize(lookup('query').value);
  const status = lookup('find-status');
  const results = lookup('find-results');
  results.replaceChildren();
  if (!query) {
    status.textContent = '请输入检索词。';
    return;
  }
  status.textContent = '正在查找…';
  try {
    const text = window.bookText;
    let matches = 0;
    const fragment = document.createDocumentFragment();
    text.forEach((body, index) => {
      const normalized = normalize(body);
      const offset = normalized.indexOf(query);
      if (offset < 0) return;
      matches += 1;
      if (matches > 60) return;
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = '#p-' + (index + 1);
      link.textContent = '第 ' + (index + 1) + ' 页';
      const excerpt = document.createElement('p');
      excerpt.textContent = (offset > 28 ? '…' : '') + normalized.slice(Math.max(0, offset - 28), offset + query.length + 33) + '…';
      item.append(link, excerpt);
      fragment.append(item);
    });
    results.append(fragment);
    status.textContent = matches ? '找到 ' + matches + ' 页' + (matches > 60 ? '，显示前 60 页。' : '。') : '没有找到匹配页面。';
  } catch {
    status.textContent = '检索暂时不可用。可以下载 PDF 后在阅读器中查找。';
  }
});
window.addEventListener('hashchange', render);
render();
