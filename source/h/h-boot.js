/* 首页启动：代码页签、主题、滚动显现、色系、导航跟随、访问量镜像。 */
initTabs({ keys: ['about', 'skills', 'timeline', 'contact'], mount: '#panes', defaultKey: 'about' });
initTheme();
initReveal();

const nav = document.getElementById('top');
const cover = document.getElementById('cover');
const layouts = cover?.querySelector('.home-layout');
if (layouts) {
  const root = document.documentElement;
  const blog = cover.querySelector('.cvr');
  const projects = cover.querySelector('#projects-layout').content.firstElementChild;
  function showLayout(name) {
    if (name === 'projects') blog.replaceWith(projects);
    else if (projects.isConnected) projects.replaceWith(blog);
    root.dataset.home = name;
    for (const button of layouts.children) {
      button.setAttribute('aria-pressed', String(button.dataset.layout === name));
    }
  }
  showLayout(root.dataset.home || 'blog');
  layouts.hidden = false;
  layouts.addEventListener('click', event => {
    const name = event.target.dataset.layout;
    if (!name) return;
    showLayout(name);
    btf.saveToLocal.set('homeLayout', name, 365);
  });
}
if (nav && cover) {
  new IntersectionObserver(([en]) => {
    nav.classList.toggle('solid', !en.isIntersecting);
  }, { threshold: .35 }).observe(cover);
}

const picks = document.querySelectorAll('.pal-pick button');
picks.forEach(b => b.addEventListener('click', () => {
  document.documentElement.setAttribute('data-pal', b.dataset.p);
  picks.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
}));

const aur = document.querySelector('.aurora-page');
const reduceM = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (aur && !reduceM && matchMedia('(hover:hover)').matches) {
  let raf = 0;
  window.addEventListener('pointermove', e => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      aur.style.setProperty('--mx', (e.clientX / innerWidth * 100).toFixed(1) + '%');
      aur.style.setProperty('--my', (e.clientY / innerHeight * 100).toFixed(1) + '%');
      raf = 0;
    });
  }, { passive: true });
}

if (nav) {
  const navLinks = [...nav.querySelectorAll('nav a[data-sec]')];
  // In compact mode the brand takes over the home link's name and current state.
  const menu = nav.querySelector('nav');
  const brand = nav.querySelector('.bd');
  const brandName = brand.getAttribute('aria-label');
  const home = navLinks.find(a => a.dataset.sec === 'cover');
  function fitMenu() {
    menu.classList.remove('compact');
    const compact = menu.scrollWidth > menu.clientWidth;
    if (compact && document.activeElement === home) brand.focus({ preventScroll: true });
    menu.classList.toggle('compact', compact);
    brand.setAttribute('aria-label', compact ? brandName + ' · ' + home.textContent : brandName);
    syncSection();
  }

  // Match the section at the reading line, even if a long section never fills a quarter of its own height.
  const sections = [...document.querySelectorAll('body > section[id]')].reverse()
    .filter(el => navLinks.some(a => a.dataset.sec === el.id));
  const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  let current, aligned;
  function syncSection() {
    const line = nav.offsetHeight + 16;
    const section = sections.find(el => el.getBoundingClientRect().top <= line);
    if (!section) return;
    // Follow an aligned heading through reflow, but release it as soon as the reader scrolls away.
    if (aligned?.y !== scrollY) {
      aligned = section !== cover && Math.abs(section.getBoundingClientRect().top - inset) <= 1
        ? { section, y: scrollY } : null;
    }
    const target = section === cover && menu.classList.contains('compact')
      ? brand : navLinks.find(a => a.dataset.sec === section.id);
    if (target === current) return;
    current = target;
    if (current === brand) brand.setAttribute('aria-current', 'page');
    else brand.removeAttribute('aria-current');
    navLinks.forEach(a => {
      const on = a === current;
      a.classList.toggle('here', on);
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }
  fitMenu();
  document.fonts?.ready.then(fitMenu);
  window.addEventListener('resize', () => {
    if (aligned) {
      aligned.section.scrollIntoView({ behavior: 'instant' });
      aligned.y = scrollY;
    }
    fitMenu();
  });
  window.addEventListener('scroll', syncSection, { passive: true });
}

function watchStat(id) {
  const src = document.getElementById(id);
  if (!src) return;
  let busy = false;
  const apply = () => {
    if (busy) return;
    const raw = src.textContent.trim();
    if (!raw || raw === '–' || raw === '-' || raw === '…') return;
    const n = Number(raw.replace(/,/g, ''));
    const text = Number.isFinite(n) ? n.toLocaleString('en-US') : raw;
    busy = true;
    if (src.textContent !== text) src.textContent = text;
    if (id === 'busuanzi_value_site_pv') src.parentElement.hidden = false;
    document.querySelectorAll(`[data-mirror="${id}"]`).forEach(el => {
      if (el.textContent !== text) el.textContent = text;
    });
    busy = false;
  };
  new MutationObserver(apply).observe(src, { childList: true, characterData: true, subtree: true });
  apply();
  setTimeout(apply, 1200);
  setTimeout(apply, 3200);
}
watchStat('busuanzi_value_site_pv');
watchStat('busuanzi_value_site_uv');
