/* 错落渐显、阅读进度、磁吸按钮。首页和文章页共用。不含鼠标光斑。 */
(function () {
  if (window.__hExtras) return;
  window.__hExtras = true;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover:hover)').matches;

  function initStagger() {
    const nodes = [...document.querySelectorAll('.rv-stagger')];
    if (!nodes.length) return;
    if (reduce) {
      nodes.forEach(n => n.classList.add('in'));
      return;
    }
    const groups = new Map();
    nodes.forEach(n => {
      const p = n.closest('[data-stagger-group]') || n.parentElement;
      if (!groups.has(p)) groups.set(p, []);
      groups.get(p).push(n);
    });
    groups.forEach(list => {
      list.forEach((el, i) => {
        if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (i * 90) + 'ms');
      });
    });
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '-40px 0px -8% 0px', threshold: 0.08 });
    nodes.forEach(n => io.observe(n));
  }

  function initReadingPosition() {
    const root = document.querySelector('#wall, #post #article-container');
    if (!root) return;
    const cards = root.id === 'wall';
    let width = innerWidth, mark;
    function remember(event) {
      if (width !== innerWidth || (event.type === 'scroll' && mark?.y === scrollY)) return;
      mark = null;
      const box = root.getBoundingClientRect();
      const line = Math.min(112, innerHeight / 3);
      if (box.top > line + 32 || box.bottom < line) return;
      const hit = document.elementFromPoint(box.left + box.width * (cards ? .25 : .5), Math.max(line, box.top + 2));
      if (!root.contains(hit)) return;
      let el;
      if (cards) {
        // Prefer the focused card in a two-column row only while it's still in view.
        const focused = document.activeElement.closest('.pcard');
        const r = focused?.getBoundingClientRect();
        const card = r && r.top <= line && r.bottom > line ? focused : hit.closest('.pcard');
        el = card?.querySelector('.tt');
        if (el && el.getBoundingClientRect().bottom < line) el = card.querySelector('.ex');
      } else {
        el = hit.closest('#article-container > *, tr, li');
      }
      if (!el) return;
      const { top, height } = el.getBoundingClientRect();
      // A wrapped paragraph can shrink to a few lines. Keep the same fraction in view.
      const fraction = !cards && top < line - 32 && height ? (line - top) / height : 0;
      mark = { el, top, height, fraction, y: scrollY };
    }
    window.addEventListener('scroll', remember, { passive: true });
    if (cards) root.addEventListener('focusin', remember);
    window.addEventListener('resize', () => {
      if (width === innerWidth) return;
      width = innerWidth;
      if (!mark || document.querySelector('dialog[open]')) return;
      const rect = mark.el.getBoundingClientRect();
      if (!rect.height) return;
      const delta = rect.top - mark.top + (rect.height - mark.height) * mark.fraction;
      if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: 'instant' });
      // Keep the same card when two cards share a row after rotation.
      mark.y = scrollY;
    });
  }

  function initProgress() {
    let bar = document.getElementById('artProgress');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'artProgress';
      bar.className = 'art-progress';
      bar.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('i');
      bar.appendChild(fill);
      document.body.prepend(bar);
    }
    const fill = bar.querySelector('i');
    if (!fill) return;
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const p = max > 0 ? (doc.scrollTop || window.scrollY) / max : 0;
      fill.style.width = (Math.min(1, Math.max(0, p)) * 100).toFixed(2) + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }

  function initMagnetic() {
    if (!canHover || reduce) return;
    document.querySelectorAll('.mag-btn').forEach(btn => {
      if (btn.dataset.mag) return;
      btn.dataset.mag = '1';
      let inner = btn.querySelector(':scope > .mag-inner');
      if (!inner) {
        inner = document.createElement('span');
        inner.className = 'mag-inner';
        while (btn.firstChild) inner.appendChild(btn.firstChild);
        btn.appendChild(inner);
      }
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${dx * 0.28}px, ${dy * 0.28}px)`;
        inner.style.transform = `translate(${dx * 0.12}px, ${dy * 0.12}px)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
        inner.style.transform = '';
      });
    });
  }

  function initPreloader() {
    const box = document.getElementById('loading-box');
    if (!box) return;
    const show = () => {
      document.body.style.overflow = 'hidden';
      box.classList.remove('loaded');
    };
    const hide = () => {
      document.body.style.overflow = '';
      box.classList.add('loaded');
    };
    document.addEventListener('pjax:send', show);
    document.addEventListener('pjax:complete', hide);
  }

  function initFigures() {
    const viewer = document.getElementById('figure-viewer');
    if (!viewer || !viewer.showModal) return;
    const stage = viewer.querySelector('.figure-stage');
    const image = stage.querySelector('img');
    const plus = viewer.querySelector('#figure-in');
    const minus = viewer.querySelector('#figure-out');
    const reset = viewer.querySelector('#figure-fit');
    let source;

    function scale(width) {
      if (!source?.naturalWidth || !stage.clientWidth) return;
      const full = source.naturalWidth;
      const fit = Math.min(full, stage.clientWidth, Math.floor(stage.clientHeight * full / source.naturalHeight));
      const next = Math.round(Math.max(fit, Math.min(full, width)));
      const center = (pos, size, total) => total > size ? (pos + size / 2) / total : .5;
      const x = center(stage.scrollLeft, stage.clientWidth, image.offsetWidth);
      const y = center(stage.scrollTop, stage.clientHeight, image.offsetHeight);
      image.style.width = next + 'px';
      stage.scrollLeft = x * next - stage.clientWidth / 2;
      stage.scrollTop = y * image.offsetHeight - stage.clientHeight / 2;
      viewer.querySelector('output').textContent = Math.round(100 * next / full) + '%';
      minus.disabled = reset.disabled = next <= fit;
      plus.disabled = next >= full;
    }

    // Keep the browser's selected picture source and the original article markup.
    for (const img of document.querySelectorAll('#article-container > picture img, #article-container > p > img, #article-container > p > picture img')) {
      if (img.matches('.no-lightbox') || img.closest('a,button')) continue;
      const frame = img.closest('picture') || img;
      // The timeline repeats its full caption in alt. Keep the visible caption once.
      const timeline = frame.matches('.ai-timeline') && img.alt && frame.nextElementSibling?.textContent.trim() === img.alt;
      if (timeline) img.alt = 'AI 技术时间线';
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'figure-open';
      open.textContent = '查看大图';
      open.setAttribute('aria-label', ['查看大图', img.alt].filter(Boolean).join(' · '));
      open.setAttribute('aria-haspopup', 'dialog');
      open.setAttribute('aria-controls', viewer.id);
      frame.after(open);
      const notice = document.createElement('span');
      notice.className = 'figure-error';
      notice.tabIndex = -1;
      notice.textContent = timeline ? '时间线图片未能加载' : ['图片未能加载', img.alt].filter(Boolean).join(' · ');
      const loaded = () => {
        const failed = img.complete && !img.naturalWidth;
        const viewing = source === img && viewer.open;
        const focused = document.activeElement === open;
        open.hidden = !img.naturalWidth;
        if (timeline) img.alt = failed ? notice.textContent : 'AI 技术时间线';
        img.classList.toggle('can-zoom', !open.hidden);
        // Keep the picture in the DOM so a later media change can recover.
        frame.hidden = failed;
        if (failed) {
          frame.before(notice);
          if (viewing) viewer.close();
          if (viewing || focused) notice.focus();
          return;
        }
        if (document.activeElement === notice) open.focus();
        notice.remove();
        if (viewing && !open.hidden) {
          image.src = img.currentSrc;
          scale(0);
        }
      };
      loaded();
      img.addEventListener('load', loaded);
      img.addEventListener('error', loaded);
      // A failed media-source change can resize the image without firing error.
      if (frame !== img) {
        new ResizeObserver(() => {
          if (img.complete && !img.naturalWidth && !frame.hidden) requestAnimationFrame(loaded);
        }).observe(img);
      }
      const show = () => {
        if (!img.naturalWidth) return;
        source = img;
        image.alt = img.alt;
        image.src = img.currentSrc;
        open.focus({ preventScroll: true });
        viewer.showModal();
        scale(0);
      };
      img.addEventListener('click', show);
      open.addEventListener('click', show);
    }

    const resize = new ResizeObserver(() => scale(0));
    resize.observe(stage);
    plus.addEventListener('click', () => scale(image.offsetWidth * 1.6));
    minus.addEventListener('click', () => scale(image.offsetWidth / 1.6));
    reset.addEventListener('click', () => scale(0));
    viewer.addEventListener('click', e => {
      if (e.target === viewer || e.target.id === 'figure-close') viewer.close();
    });
    viewer.addEventListener('close', () => {
      if (viewer.open) return;
      source = null;
      image.removeAttribute('src');
    });
  }

  // Keep transient filters in this history entry. Shared URLs always open the default view.
  function initListHistory() {
    const cats = document.querySelector('.cats');
    const periods = document.querySelector('details.periods');
    if (!cats && !periods) return;

    const links = '#wall .pcard > a, .period-links a, .topic-list a, .reading-item';
    const saved = history.state?.liusList;
    if (periods && saved?.months) periods.open = true;
    if (saved?.focus && document.activeElement === document.body &&
        performance.getEntriesByType('navigation')[0]?.type === 'back_forward') {
      const link = [...document.querySelectorAll(links)].find(a => a.getAttribute('href') === saved.focus);
      link?.focus({ preventScroll: true });
    }

    function save() {
      const active = document.activeElement;
      const liusList = {
        category: cats?.querySelector('[aria-pressed=true]')?.dataset.c,
        months: periods?.open,
        focus: active?.matches(links) && active.matches(':focus-visible') ? active.getAttribute('href') : null
      };
      try {
        history.replaceState({ ...history.state, liusList }, '');
      } catch {
        // A restricted history should never prevent filtering or navigation.
      }
    }

    // Reload may snapshot the current entry before pagehide.
    cats?.addEventListener('click', save);
    document.getElementById('cover')?.addEventListener('click', event => {
      if (event.target.closest('.acts a[href="#posts"]')) save();
    });
    periods?.addEventListener('toggle', save);
    window.addEventListener('pagehide', save);
  }

  function boot() {
    initListHistory();
    initFigures();
    initStagger();
    initReadingPosition();
    initProgress();
    initMagnetic();
    initPreloader();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* ---- 文章页目录当前项的深橙竖线 ---- */
(() => {
  if (window.__hTocGlide) return;
  window.__hTocGlide = true;

  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');

  function init() {
    const card = document.getElementById('card-toc');
    const box = card && card.querySelector('.toc-content');
    if (!box || box.querySelector('.toc-glide')) return;

    const bar = document.createElement('i');
    bar.className = 'toc-glide';
    bar.setAttribute('aria-hidden', 'true');
    box.appendChild(bar);

    let last = null;
    const place = (instant) => {
      const a = box.querySelector('.toc-link.active');
      const visible = box.getClientRects().length > 0 && box.offsetHeight > 0;
      if (!a || !visible) {
        bar.style.opacity = '0';
        last = null;
        return;
      }
      const br = box.getBoundingClientRect();
      const ar = a.getBoundingClientRect();
      const x = ar.left - br.left + box.scrollLeft + 1;
      const y = ar.top - br.top + box.scrollTop + 3;
      const h = Math.max(0, ar.height - 6);
      const still = instant || last === null || reduceMQ.matches;
      bar.classList.toggle('toc-glide-still', still);
      bar.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      bar.style.height = h.toFixed(1) + 'px';
      bar.style.opacity = '1';
      if (still) { void bar.offsetHeight; bar.classList.remove('toc-glide-still'); }
      last = a;
    };

    let queued = false;
    const schedule = (instant) => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; place(instant); });
    };

    new MutationObserver(() => schedule(false))
      .observe(box, { subtree: true, attributes: true, attributeFilter: ['class'] });
    new MutationObserver(() => schedule(true))
      .observe(card, { attributes: true, attributeFilter: ['class', 'style'] });
    box.addEventListener('scroll', () => schedule(true), { passive: true });
    new ResizeObserver(() => schedule(true)).observe(box);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => schedule(true));
    schedule(true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
