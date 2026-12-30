'use strict';
const $ = (query, root = document) => root.querySelector(query);
const $$ = (query, root = document) => [...root.querySelectorAll(query)];
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
const partNames = ['绪论', '预备知识', '图像哈希学习', '视频哈希学习', '视频检索系统', '总结与展望'];
const ordinal = ['一','二','三','四','五','六'].map(n => '第' + n + '部分');
const partChapters = i => chapters.filter(c => c.part === i+1);

// Sparse traces behind the frame sequence.
const trace = t => `M-60 ${379+t*10} C 206 ${292+t*6} 353 ${562-t*4} 632 ${424+t*5} S1050 ${608-t*20} 1540 ${190+t*13}`;
$('.flow').innerHTML = `<defs><linearGradient id="air"><stop stop-color="#74b9ff" stop-opacity=".21"/><stop offset=".15" stop-color="#8bc0ff" stop-opacity=".04"/><stop offset=".37" stop-color="#a5d1ff" stop-opacity=".06"/><stop offset=".6" stop-color="#629ef9" stop-opacity=".21"/><stop offset="1" stop-color="#468fff" stop-opacity=".29"/></linearGradient></defs>
  <g fill="none" stroke="url(#air)" stroke-width=".95">${Array.from({length:13},(_,n)=>`<path d="${trace(n)}"/>`).join('')}</g>`;

function menu(open) {
  $('#nav').classList.toggle('open',open);
  $('#nav-toggle').setAttribute('aria-expanded', String(open));
  $('#nav-toggle').setAttribute('aria-label', open?'关闭导航':'打开导航');
  $('#nav-toggle use').setAttribute('href', open ? '#close' : '#menu');
}
$('#nav-toggle').onclick = () => menu(!$('#nav').classList.contains('open'));
document.addEventListener('click', e => {
  if (!e.target.closest('#nav-toggle') && $('#nav').classList.contains('open')) menu(false);
});
const links = $$('#nav a');
function activeNav() {
  const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3;
  const active = bottom ? links.at(-1) : links.filter(a => $(a.hash).getBoundingClientRect().top <= 135).at(-1) || links[0];
  if (active.hasAttribute('aria-current')) return;
  links.forEach(a => a.removeAttribute('aria-current'));
  active.setAttribute('aria-current','location');
}
window.addEventListener('scroll',activeNav,{passive:true});
window.addEventListener('resize', activeNav);
activeNav();
if (!navigator.platform.includes('Mac')) $('kbd').textContent = 'Ctrl K';

const modal = id => {
  const el = $(id);
  if (!el.open) el.showModal();
};
const catalog = $('#catalog');
const input = $('#search-input');
function renderMatches() {
  const q = input.value.trim().toLowerCase().replace(/\s+/g, '');
  const chapter = q.match(/^(?:第)?(\d+)章?$/);
  const sample = $('#sample-link').href;
  let count = 0;
  $('#matches').innerHTML = ordinal.map((title, i) => {
    const list = partChapters(i).map(c => {
      const terms = [title, partTitles[i], partNames[i], c.title, c.method, c.label, c.no === 5 ? '试读样章' : ''];
      if (chapter ? Number(chapter[1]) !== c.no :
          !terms.some(t => t && t.toLowerCase().replace(/\s+/g,'').includes(q))) return '';
      count++;
      let action = '';
      if (c.no === 5) {
        action = `<a class="sample-access" href="${sample}" target="_blank" rel="noopener">试读 PDF ${icon('external')}</a>`;
      } else if (c.repo) {
        action = `<a href="${codeURL(c)}" target="_blank" rel="noopener">${c.method} 配套代码 ${icon('external')}</a>`;
      }
      return `<div class="match"><span>第 ${c.no} 章</span><div>${c.title}${action}</div><small>第 ${c.page} 页</small></div>`;
    }).join('');
    return list ? '<h3>' + title + '　' + partTitles[i] + '</h3>' + list : '';
  }).join('');
  if (!count) $('#matches').innerHTML = '<div class="empty">没有找到相关章节。试试“长尾”或“量化”。<button class="text-link" id="clear-search">清空搜索</button></div>';
  $('#matches').scrollTop = 0;
}


function openCatalog(search = false) {
  menu(false);
  input.value = '';
  renderMatches();
  $('#catalog-title').textContent = search ? '搜索章节' : '全书目录';
  modal('#catalog');
  if (search) input.focus();
  else $('#catalog [data-close]').focus({preventScroll:true});
}
input.addEventListener('input', renderMatches);
catalog.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); catalog.close(); return; }
  const list = $$('.match a');
  if (!list.length || e.isComposing) return;
  const index = list.indexOf(document.activeElement);
  if (e.key === 'Enter' && document.activeElement === input && $$('.match').length === 1) {
    e.preventDefault(); list[0].click();
  }
  if (['ArrowDown','ArrowUp'].includes(e.key)) {
    e.preventDefault();
    if (e.key === 'ArrowUp' && index < 1) input.focus();
    else list[Math.min(list.length-1,index+(e.key==='ArrowDown'?1:-1))].focus();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#nav').classList.contains('open')) menu(false);
  if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'k') return;
  if ($('dialog[open]:not(#catalog)')) return;
  e.preventDefault();
  openCatalog(true);
});

const codeURL = c => 'https://github.com/iFamilyi/' + c.repo;
function route() {
  const n = Number(/^#chapter-([1-9]\d*)$/.exec(location.hash)?.[1]);
  if (catalog.open) catalog.close();
  if (!chapters[n-1]) return;
  history.replaceState(null, '', '#chapters');
  $('#chapters').scrollIntoView();
  openCatalog(true);
  input.value = String(n);
  renderMatches();
}
window.addEventListener('hashchange', route);
window.addEventListener('pageshow', e => {if(e.persisted && catalog.open) catalog.close();activeNav()});
document.addEventListener('click', e => {
  const trigger = e.target.closest('button, a');
  if (!trigger) return;
  if (trigger.matches('[data-close]')) {
    const dialog = trigger.closest('dialog');
    dialog.close();
  }
  if (trigger.matches('[data-catalog]')) openCatalog(trigger.dataset.catalog === 'search');
  if (trigger.matches('#clear-search')) {
    input.value = '';
    renderMatches();
    input.focus();
  }
  if (!trigger.matches('a[href^="#"]') || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (trigger.closest('dialog')) {
    if ($('#movie').open) $('#movie').close();
    requestAnimationFrame(()=>$(trigger.hash)?.scrollIntoView());
  }
});
$$('dialog').forEach(dialog => {
  let backdrop = false;
  const outside = e => {
    const r=dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  dialog.addEventListener('pointerdown', e => { backdrop = outside(e); });
  dialog.addEventListener('click', e => {
    if (e.target === dialog && backdrop && outside(e)) {
      dialog.close();
    }
  });
});

function filterRepos(part) {
  $('#repos').innerHTML = chapters.filter(c => c.repo && (!part || c.part === part)).map(c =>
    `<a class="repo" target="_blank" rel="noopener" href="${codeURL(c)}">
      <span class="repo-chapter">第 ${c.no} 章</span>
      <span class="repo-title"><strong>${c.method}</strong>${c.label}</span>
      <span class="repo-link" aria-label="GitHub">${icon('github')}${icon('external')}</span>
    </a>`
  ).join('');
}
filterRepos(0);
$$('[data-filter]').forEach(button => button.onclick = () => {
  $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed',String(b===button)));
  filterRepos(Number(button.dataset.filter));
  activeNav();
});

const refs=[
  '陈勇, 张德, 林宙辰, 李学龙. 视频大数据高效表征与检索：哈希学习技术探索[M]. 北京: 清华大学出版社, 2026.',
  `@book{chen2026videohashing,
  title     = {视频大数据高效表征与检索：哈希学习技术探索},
  author    = {{陈勇} and {张德} and {林宙辰} and {李学龙}},
  publisher = {清华大学出版社},
  address   = {北京},
  year      = {2026},
  isbn      = {978-7-302-73076-7}
}`
];
const copy = $('#copy');
const text = $('#ref-text');
function setRef(i) {
  text.textContent = refs[i];
  copy.textContent = '复制引用';
  $$('#citation .filters button').forEach((btn,n) => btn.setAttribute('aria-pressed',String(n===i)));
}
$('#cite-open').onclick = () => { setRef(0); modal('#citation'); };
$$('#citation .filters button').forEach((btn,n) => btn.onclick = () => setRef(n));
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(text.textContent);
    copy.innerHTML = icon('check') + '已复制';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(text);
    const selection = window.getSelection();
    selection.removeAllRanges(); selection.addRange(range);
    copy.textContent = document.execCommand('copy')?'已复制':'已选中，请手动复制';
  }
};
const cover = $('.cover img');
const hideCover = () => {cover.hidden=true;$('.cover').setAttribute('aria-label','前往清华大学出版社图书详情页');};
cover.addEventListener('error',hideCover);
if(cover.complete && !cover.naturalWidth) hideCover();
route();
