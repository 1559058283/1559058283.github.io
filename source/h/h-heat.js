/* 写作活跃热力图。数据来自构建时注入的 window.H_HEAT（Hexo 文章日期）。 */
(function () {
  const POSTS = Array.isArray(window.H_HEAT) ? window.H_HEAT : [];
  const byDay = Object.create(null);
  POSTS.forEach(p => {
    if (!p || !p.d) return;
    if (!byDay[p.d]) byDay[p.d] = [];
    byDay[p.d].push(p.t || '未命名');
  });

  function fmtYMD(dt) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  function monIndex(dt) {
    return (dt.getDay() + 6) % 7;
  }
  function level(n) {
    if (n <= 0) return 0;
    if (n === 1) return 1;
    if (n === 2) return 2;
    if (n === 3) return 3;
    return 4;
  }
  function tipText(ymd, titles) {
    const n = titles.length;
    if (!n) return `${ymd} · 无发帖`;
    if (n === 1) return `${ymd} · 1 篇：${titles[0]}`;
    return `${ymd} · ${n} 篇：${titles.join('；')}`;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  function render() {
    const root = document.getElementById('heat');
    const meta = document.getElementById('heatMeta');
    if (!root) return;

    const end = new Date();
    end.setHours(0, 0, 0, 0);
    const start = new Date(end);
    start.setDate(start.getDate() - 52 * 7);
    start.setDate(start.getDate() - monIndex(start));

    const weeks = [];
    const cursor = new Date(start);
    while (weeks.length < 53) {
      const week = [];
      for (let i = 0; i < 7; i++) {
        week.push(new Date(cursor));
        cursor.setDate(cursor.getDate() + 1);
      }
      weeks.push(week);
    }

    const MONTHS = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
    const monthLabels = weeks.map((w, wi) => {
      const mon = w[0];
      if (wi === 0) return mon.getMonth();
      return mon.getMonth() !== weeks[wi - 1][0].getMonth() ? mon.getMonth() : -1;
    });

    const monthsRow = monthLabels.map((m, i) => {
      if (m < 0 || (i === 0 && (monthLabels[1] >= 0 || monthLabels[2] >= 0))) return '';
      const endLabel = i >= weeks.length - 2;
      return `<span class="${endLabel ? 'end' : ''}" style="grid-column:${Math.min(i + 1, weeks.length - 1)} / span 2">${MONTHS[m]}</span>`;
    }).join('');
    const dayLabels = ['一', '二', '三', '四', '五', '六', '日'];
    const labelCol = dayLabels.map((lb, i) =>
      (i === 0 || i === 2 || i === 4) ? `<span>${lb}</span>` : '<span class="hid" aria-hidden="true"></span>'
    ).join('');

    let recent = 0;
    const cells = weeks.map(week => {
      const col = week.map(dt => {
        const ymd = fmtYMD(dt);
        const future = dt > end;
        const titles = future ? [] : byDay[ymd] || [];
        const n = titles.length;
        recent += n;
        const lv = level(n);
        const tip = esc(tipText(ymd, titles));
        const cls = ['heat-cell', future ? 'fut' : '', n ? 'has' : ''].filter(Boolean).join(' ');
        return `<button type="button" class="${cls}" tabindex="-1"${future ? ' disabled' : ''} data-d="${ymd}" data-lv="${lv}" data-tip="${tip}" aria-label="${tip}"></button>`;
      }).join('');
      return `<div class="heat-week">${col}</div>`;
    }).join('');

    if (meta) meta.innerHTML = `近 53 周 · <b>${recent}</b> 篇`;
    root.innerHTML = `
      <div class="heat-wrap">
        <div class="heat-ylabels" aria-hidden="true">${labelCol}</div>
        <div class="heat-body">
          <div class="heat-months">${monthsRow}</div>
          <div class="heat-grid" role="group" aria-label="写作日历，上下选日期，左右换周，Home 和 End 到首末日">${cells}</div>
        </div>
      </div>
      <div class="heat-foot">
        <span class="heat-hint">左右滑动看往期</span>
        <div class="heat-legend" aria-hidden="true">
          <span>少</span>
          <i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i>
          <span>多</span>
        </div>
      </div>`;

    let tip = document.getElementById('heatTip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'heatTip';
      tip.className = 'heat-tip';
      tip.setAttribute('role', 'tooltip');
      tip.hidden = true;
      document.body.appendChild(tip);
    }
    const header = document.getElementById('top');
    const published = root.querySelectorAll('.heat-cell.has');
    const showTip = el => {
      const text = el.getAttribute('data-tip') || '';
      const ymd = el.getAttribute('data-d') || '';
      const titles = (byDay[ymd] || []);
      const n = titles.length;
      // 浮层只展示摘要，按钮的 aria-label 保留当天全部标题。
      const shown = titles.slice(0, innerHeight < 480 ? 1 : 3);
      const more = n > shown.length ? `<div class="d">另有 ${n - shown.length} 篇</div>` : '';
      tip.innerHTML = n
        ? `<div class="d">${esc(ymd)}</div><div class="n">${n} 篇</div><ul>${shown.map(t => `<li>${esc(t)}</li>`).join('')}</ul>${more}`
        : `<div class="d">${esc(text)}</div>`;
      tip.hidden = false;
      tip.classList.add('show');
      tip.classList.remove('short');
      const er = el.getBoundingClientRect();
      const above = er.top - header.offsetHeight;
      const below = innerHeight - er.bottom;
      // Keep nearby publication dates visible when choosing a side.
      let up = above, down = below;
      if (n) {
        const area = scroller.getBoundingClientRect();
        const reach = tip.offsetWidth;
        for (const cell of published) {
          const r = cell.getBoundingClientRect();
          if (r.right <= area.left || r.left >= area.right || Math.abs(r.left - er.left) > reach) continue;
          if (r.bottom <= er.top) up = Math.min(up, er.top - r.bottom);
          if (r.top >= er.bottom) down = Math.min(down, r.top - er.bottom);
        }
        if (innerHeight < 480 || Math.max(up, down) < tip.offsetHeight + 8) {
          tip.classList.add('short');
          if (innerWidth < 420 && ymd.startsWith(end.getFullYear() + '-')) {
            tip.querySelector('.d').textContent = ymd.slice(5);
          }
        }
      }
      const gap = tip.classList.contains('short') ? 4 : 8;
      const height = tip.offsetHeight;
      const half = tip.offsetWidth / 2;
      const center = Math.max(half + 8, Math.min(er.left + er.width / 2, innerWidth - half - 8));
      const placeBelow = above < height + gap || (up < height + gap && down > up && below >= height + gap);
      tip.style.left = center + 'px';
      tip.style.top = (placeBelow ? er.bottom + gap + height : er.top - gap) + 'px';
    };
    const hideTip = () => {
      tip.classList.remove('show');
      tip.hidden = true;
    };
    const scroller = root.querySelector('.heat-body');
    const days = [...root.querySelectorAll('.heat-cell:enabled')];
    let current = days.filter(day => day.classList.contains('has')).pop() || days.at(-1);
    current.tabIndex = 0;
    scroller.scrollLeft = scroller.scrollWidth;

    // 横滑时只显示完整的月标，避免「12月」在左侧被截成「2月」。
    if ('IntersectionObserver' in window) {
      const months = new IntersectionObserver(entries => {
        for (const entry of entries) {
          entry.target.style.visibility = entry.intersectionRatio >= .99 ? '' : 'hidden';
        }
      }, { root: scroller, threshold: .99 });
      scroller.querySelectorAll('.heat-months span').forEach(label => months.observe(label));
    }

    const showDate = el => {
      current.tabIndex = -1;
      current = el;
      current.tabIndex = 0;
      showTip(el);
    };
    root.addEventListener('keydown', event => {
      if (event.target !== current || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'Escape') return hideTip();
      const i = days.indexOf(current);
      const targets = {
        Home: 0, End: days.length - 1,
        ArrowLeft: i - 7, ArrowRight: i + 7,
        ArrowUp: i % 7 ? i - 1 : i,
        ArrowDown: i % 7 < 6 ? i + 1 : i
      };
      if (!Object.hasOwn(targets, event.key)) return;
      event.preventDefault();
      const target = days[targets[event.key]];
      if (!target || target === current) return;
      target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      target.focus({ preventScroll: true });
    });
    root.addEventListener('focusin', event => showDate(event.target));
    root.addEventListener('focusout', hideTip);
    root.addEventListener('click', event => {
      if (event.target.matches('.heat-cell:enabled')) showDate(event.target);
    });
    root.addEventListener('pointerover', event => {
      if (event.pointerType === 'mouse' && event.target.matches('.heat-cell:enabled')) showTip(event.target);
    });
    root.addEventListener('pointerout', event => {
      if (event.pointerType === 'mouse') hideTip();
    });
    const reposition = () => {
      if (tip.hidden) return;
      const rect = current.getBoundingClientRect();
      const box = scroller.getBoundingClientRect();
      if (document.activeElement === current && rect.right > box.left && rect.left < box.right &&
          rect.top > 48 && rect.bottom <= innerHeight + 1) showTip(current);
      else hideTip();
    };
    // Keep the middle week, even if a wider layout temporarily fits the entire year.
    let width = innerWidth, left = scroller.scrollLeft, center = 1, browsing = false;
    scroller.addEventListener('scroll', () => {
      if (width === innerWidth && left !== scroller.scrollLeft) {
        left = scroller.scrollLeft;
        const w = scroller.clientWidth, total = scroller.scrollWidth;
        center = left + w >= total - 1 ? 1 : left <= 1 ? 0 : (left + w / 2) / total;
        browsing = true;
      }
      reposition();
    }, { passive: true });
    window.addEventListener('scroll', () => {
      if (browsing && width === innerWidth) {
        const box = scroller.getBoundingClientRect();
        if (box.top < header.offsetHeight || box.bottom > innerHeight + 1) browsing = false;
      }
      reposition();
    }, { passive: true });
    window.addEventListener('resize', () => {
      const changed = width !== innerWidth;
      width = innerWidth;
      if (document.activeElement === current && !tip.hidden) {
        current.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      } else if (changed) {
        scroller.scrollLeft = center * scroller.scrollWidth - scroller.clientWidth / 2;
        left = scroller.scrollLeft;
        if (browsing && !document.querySelector('dialog[open]')) {
          scroller.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
      }
      reposition();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
