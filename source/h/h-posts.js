/* 文章墙筛选。卡片由 Hexo 渲染，这里只做分类显隐。
   筛选时保留的卡片从原位置平滑移到新位置（FLIP），
   离开的卡片先在原位缩小淡出，回来的卡片在新位置依次淡入；下方的「查看全部」和页尾跟着高度平滑移动。
   连续点击会先把上一次动画收到终点并清掉，再开始下一次。
   系统开启「减少动态效果」时保持原来的直接切换。 */
(() => {
  const wall = document.getElementById('wall');
  if (!wall) return;
  const btns = document.querySelectorAll('.cats button');
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const more = document.querySelector('.wall-more');
  const followers = () => [more, document.querySelector('.footer-band')].filter(Boolean);

  // 过渡样式由脚本注入，这样只改这一个文件，不动模板。
  const st = document.createElement('style');
  st.textContent = `
    .wall.pf-anim{position:relative;}
    .wall.pf-anim .pcard,.wall.pf-anim .pcard:hover{transition:none!important;}
    .wall .pcard.pf-leave{position:absolute;margin:0;pointer-events:none;z-index:1;}
    .wall-more.pf-anim,.footer-band.pf-anim{transition:none!important;}
  `;
  document.head.appendChild(st);

  const EASE = 'cubic-bezier(.22,.8,.26,1)';
  const cards = () => [...wall.querySelectorAll('.pcard')];
  const ids = c => (c.dataset.c || '').split('|').filter(Boolean);
  const inFlow = c => c.style.display !== 'none' && !c.classList.contains('pf-leave');
  let running = [];   // 进行中的动画
  let ghosts = [];    // 正在淡出的离开卡片
  let pendingOff = null;

  const clearInline = el => { ['position','left','top','width','height','margin','opacity','transform','zIndex'].forEach(k => { el.style[k] = ''; }); };

  // 结束上一次切换：收到终点布局，并取消 fill 动画，避免下一次叠在未结束的效果上。
  function settle() {
    if (pendingOff) { clearTimeout(pendingOff); pendingOff = null; }
    const drop = a => { try { a.cancel(); } catch (e) {} };
    running.forEach(drop);
    running = [];
    ghosts.forEach(c => { c.classList.remove('pf-leave'); clearInline(c); c.style.display = 'none'; });
    ghosts = [];
    cards().forEach(c => { c.style.transform = ''; c.style.opacity = ''; c.style.transformOrigin = ''; });
    followers().forEach(el => { el.style.transform = ''; el.style.transition = ''; el.classList.remove('pf-anim'); });
    wall.classList.remove('pf-anim');
  }

  function legacy(k) {
    btns.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.c === k)));
    cards().forEach(card => {
      const show = k === 'all' || ids(card).includes(k);
      if (show) {
        card.style.display = '';
        requestAnimationFrame(() => card.classList.remove('hide'));
      } else if (reduceMQ.matches) {
        card.style.display = 'none';
      } else {
        card.classList.add('hide');
        setTimeout(() => { if (card.classList.contains('hide')) card.style.display = 'none'; }, 320);
      }
    });
  }

  function flip(k) {
    // 上一次先落到终点，再读当前位置，避免连点时从半程位置叠算。
    settle();
    const wr0 = wall.getBoundingClientRect();
    const moreTop0 = more ? more.getBoundingClientRect().top : 0;
    const first = new Map();
    cards().forEach(c => {
      const r = c.getBoundingClientRect();
      first.set(c, { left: r.left - wr0.left, top: r.top - wr0.top, width: r.width, height: r.height, shown: inFlow(c) });
    });

    btns.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.c === k)));

    const leave = [], stay = [], enter = [];
    cards().forEach(c => {
      const show = k === 'all' || ids(c).includes(k);
      const f = first.get(c);
      c.classList.remove('hide');
      if (show && f.shown) stay.push(c);
      else if (show) enter.push(c);
      else if (f.shown) leave.push(c);
    });

    // 离开的卡片：钉在原位，不占网格空间。
    wall.classList.add('pf-anim');
    leave.forEach(c => {
      const f = first.get(c);
      c.classList.add('pf-leave');
      Object.assign(c.style, { left: f.left + 'px', top: f.top + 'px', width: f.width + 'px', height: f.height + 'px' });
    });
    stay.forEach(c => { c.style.display = ''; });
    enter.forEach(c => { c.style.display = ''; });

    // Last
    const wr1 = wall.getBoundingClientRect();
    const last = new Map();
    [...stay, ...enter].forEach(c => {
      const r = c.getBoundingClientRect();
      last.set(c, { left: r.left - wr1.left, top: r.top - wr1.top, width: r.width, height: r.height });
    });

    const LEAVE_MS = 200, MOVE_MS = 480, ENTER_MS = 420;
    let endAt = 0;
    const play = (el, frames, opt) => {
      const a = el.animate(frames, { fill: 'both', easing: EASE, ...opt });
      // 某些情况下（元素样式刚变、动画处于 pending）起始时间不会自动确定，手动对齐到当前时间线。
      try { if (a.startTime === null && a.pending) a.startTime = document.timeline.currentTime - 0; } catch (e) {}
      running.push(a);
      endAt = Math.max(endAt, (opt.delay || 0) + opt.duration);
      return a;
    };

    // 离开：原位缩小淡出
    leave.forEach(c => {
      play(c, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.96)' }], { duration: LEAVE_MS, easing: 'ease-out' });
    });
    ghosts = leave;

    // 保留：从旧位置移到新位置（尺寸变了就一起缩放）
    let moved = 0;
    stay.forEach(c => {
      const a = first.get(c), b = last.get(c);
      const dx = a.left - b.left, dy = a.top - b.top;
      const sx = b.width ? a.width / b.width : 1, sy = b.height ? a.height / b.height : 1;
      if (Math.abs(dx) < .5 && Math.abs(dy) < .5 && Math.abs(sx - 1) < .01 && Math.abs(sy - 1) < .01) return;
      const delay = (leave.length ? 60 : 0) + Math.min(moved++, 5) * 30;
      c.style.transformOrigin = '0 0';
      play(c, [
        { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
        { transform: 'translate(0, 0) scale(1, 1)' }
      ], { duration: MOVE_MS, delay });
    });

    // 进入：在新位置轻轻上浮淡入，依次错开
    const enterBase = (leave.length ? 140 : 40) + (moved ? 60 : 0);
    enter.forEach((c, i) => {
      play(c, [{ opacity: 0, transform: 'translateY(12px) scale(.985)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: ENTER_MS, delay: enterBase + i * 60 });
    });

    // 下方的「查看全部」和页尾：布局高度已经变了，先把它们移回原处，再滑到新位置。
    const heightDelay = leave.length ? 80 : 0;
    if (more) {
      const dy = moreTop0 - more.getBoundingClientRect().top;
      if (Math.abs(dy) > .5) {
        followers().forEach(el => {
          el.classList.add('pf-anim');
          play(el, [{ transform: `translateY(${dy}px)` }, { transform: 'translateY(0)' }], { duration: MOVE_MS, delay: heightDelay });
        });
      }
    }

    // 收尾：清掉临时状态，停在最终布局。
    const finish = () => {
      pendingOff = null;
      leave.forEach(c => {
        c.classList.remove('pf-leave');
        clearInline(c);
        c.style.display = 'none';
      });
      ghosts = [];
      running.forEach(a => { try { a.cancel(); } catch (e) {} });
      running = [];
      cards().forEach(c => { c.style.transform = ''; c.style.opacity = ''; c.style.transformOrigin = ''; });
      followers().forEach(el => { el.style.transform = ''; el.classList.remove('pf-anim'); });
      wall.classList.remove('pf-anim');
    };
    pendingOff = setTimeout(finish, endAt + 40);
  }

  btns.forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.c;
    if (reduceMQ.matches || !Element.prototype.animate) { settle(); legacy(k); return; }
    if (b.getAttribute('aria-pressed') === 'true') return;
    flip(k);
  }));
})();
