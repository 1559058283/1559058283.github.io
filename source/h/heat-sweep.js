/* 热力图进场。等热力图条进入视口（拿到 .in）后再开始，只播一次。
   h-heat.js 在 DOMContentLoaded 时才渲染格子，所以这里也等 DOMContentLoaded 之后再初始化。 */
(() => {
  function init() {
    const strip = document.querySelector('.heat-strip');
    const grid = strip && strip.querySelector('.heat-grid');
    if (!strip || !grid) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    [...grid.querySelectorAll('.heat-week')].forEach((wk, i) => wk.style.setProperty('--w', i));
    strip.classList.add('hs-armed');
    // 等卡片本身的渐显（.7s）走过大半，再开始铺格子，避免格子动画被整卡的淡入盖住
    const run = () => setTimeout(() => requestAnimationFrame(() => strip.classList.add('hs-run')), 420);
    if (strip.classList.contains('in')) { run(); return; }
    const mo = new MutationObserver(() => {
      if (strip.classList.contains('in')) { mo.disconnect(); run(); }
    });
    mo.observe(strip, { attributes: true, attributeFilter: ['class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
