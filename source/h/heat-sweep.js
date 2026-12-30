/* 只有能整行显示的日历才按周入场。焦点进入后永久结束本次动画。 */
(() => {
  function init() {
    const strip = document.querySelector('.heat-strip');
    const body = strip?.querySelector('.heat-body');
    if (!body || body.scrollWidth > body.clientWidth || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    body.querySelectorAll('.heat-week').forEach((week, i) => week.style.setProperty('--w', i));
    strip.classList.add('hs-run');
    strip.addEventListener('focusin', () => strip.classList.remove('hs-run'), { once: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
