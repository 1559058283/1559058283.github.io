/* =====================================================================
   ⌘K 命令面板
   ⌘K / Ctrl+K 唤起 · ↑↓ 选择 · ⏎ 执行 · Esc 关闭
   文章与分类来自首页注入的 window.H_CMDK（真实 Hexo 数据）
   ===================================================================== */
(() => {
  const panel = document.getElementById('cmdk');
  const input = document.getElementById('cmdkInput');
  const list = document.getElementById('cmdkList');
  if (!panel) return;

  const empty = panel.querySelector('.cmdk-empty');
  const flip = document.getElementById('flipBtn');
  const cancel = document.getElementById('cmdkClose');
  const data = window.H_CMDK || { posts: [], cats: [] };

  const go = (sel, hash) => () => {
    const el = document.querySelector(sel);
    if (!el) { location.href = '/' + (hash || ''); return; }
    const heading = el.querySelector('h1, h2');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    el.scrollIntoView();
  };
  const tab = f => () => {
    const btn = document.querySelector(`[role="tab"][data-f="${f}"]`);
    if (btn) {
      const rear = btn.closest('.rear');
      if (rear.inert) flip.click();
      btn.click();
      btn.focus({ preventScroll: true });
      (flip.offsetWidth ? document.getElementById('flip') : rear).scrollIntoView();
    } else location.href = '/#whoami';
  };
  const pal = p => () => {
    document.querySelector(`.pal-pick [data-p="${p}"]`)?.click();
  };
  const cat = id => () => {
    const btn = document.querySelector(`.cats [data-c="${CSS.escape(id)}"]`);
    if (btn) {
      btn.click();
      btn.focus({ preventScroll: true });
      document.querySelector('#posts')?.scrollIntoView();
    } else location.href = '/#posts';
  };

  const projects = [
    ['Agent Memory', '本地记忆', '命令行 CLI MCP 保存进度 接着做 mem boot'],
    ['Agent Mempool', '会话交接', 'macOS 换助手 交给另一个助手 预览会话']
  ].map(([t, hint, terms]) => {
    const slug = t.replace(' ', '-');
    return {
      g:'作品集', ic:'§', t, hint, k:[slug, hint, terms].join(' '),
      run: () => { location.href = '/projects/' + `#${slug}`; }
    };
  });

  const blogSource = {
    g:'外部链接', ic:'↗', t:'博客源码', hint:'GitHub', k:'',
    run: () => window.open('https://github.com/1559058283/1559058283.github.io', '_blank', 'noopener')
  };

  const CMDS = [
    ...(data.posts || []).map(p => ({
      g:'文章', ic:'›', t:p.t, k:'文章 ' + (p.k || ''), hint:p.hint,
      run: () => { location.href = p.href; }
    })),

    { g:'跳转', ic:'§', t:'回到封面',        k:'cover top 顶部 主页', run: go('#cover', '#cover') },
    { g:'跳转', ic:'§', t:'我是谁',          k:'whoami about 关于 笔者', run: go('#whoami', '#whoami') },
    { g:'跳转', ic:'§', t:'文章列表',        k:'posts 文章 列表',     run: go('#posts', '#posts') },
    { g:'跳转', ic:'§', t:'作品集', k:'项目 工具',
      run: () => { location.href = '/projects/'; } },

    { g:'跳转', ic:'§', t:'关于与联系', k:'作者 邮箱 about',
      run: () => { location.href = '/about/'; } },
    { g:'文件', ic:'J', t:'AboutMe.java',    k:'about 关于 自我介绍',  run: tab('about') },
    { g:'文件', ic:'J', t:'Skills.java',     k:'skills 技能 技术栈',   run: tab('skills') },
    { g:'文件', ic:'L', t:'timeline.log',    k:'timeline 时间线 轨迹', run: tab('timeline') },
    { g:'文件', ic:'M', t:'contact.md',      k:'contact 联系 邮箱',    run: tab('contact') },

    { g:'分类', ic:'#', t:'全部文章',        k:'all 全部',            run: cat('all') }
  ];

  (data.cats || []).forEach(c => CMDS.push({
    g:'分类', ic:'#', t:c.name, k:`${c.name} ${c.k || ''}`, run: cat(c.id)
  }));

  CMDS.push(
    { g:'彩蛋', ic:'★', t:'翻转收藏卡', k:'card flip 卡片 闪卡 宝可梦 鼠鼠',
      control: flip,
      run: () => {
        flip.click();
        flip.focus({ preventScroll: true });
        document.getElementById('flip').scrollIntoView();
      } },

    { g:'外观', ic:'◐', t:'色系 · 晨光',    k:'dawn 暖 米白 蜜桃', run: pal('dawn') },
    { g:'外观', ic:'◐', t:'色系 · 青瓷',    k:'celadon 青 绿 冷', run: pal('celadon') },
    { g:'外观', ic:'◐', t:'色系 · 晚樱',    k:'dusk 粉 紫 柔',    run: pal('dusk') },
    { g:'外观', ic:'◑', t:'切换深色 / 浅色', k:'dark light theme 暗',
      run: () => document.getElementById('theme')?.click() },

    { g:'链接', ic:'↗', t:'GitHub',       k:'github 代码 仓库',
      run: () => window.open('https://github.com/1559058283', '_blank', 'noopener') },
    { g:'链接', ic:'✉', t:'发邮件给 LiuS', k:'mail email 联系',
      run: () => { location.href = 'mailto:lswyyj@163.com'; } },
    { g:'链接', ic:'∞', t:'RSS 订阅',     k:'rss feed atom 订阅',
      run: () => window.open('/atom.xml', '_blank', 'noopener') }
  );
  if (data.posts?.length) CMDS.push({
    g:'链接', ic:'≡', t:'文章归档', k:'archive 归档 archives',
    run: () => { location.href = '/archives/'; }
  });

  function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }
  function score(q, item) {
    if (!q) return 0;
    const hay = (item.t + ' ' + item.k).toLowerCase();
    let i = 0, hits = 0;
    for (const ch of q) {
      const at = hay.indexOf(ch, i);
      if (at === -1) return -1;
      if (at === i) hits += 2; else hits += 1;
      i = at + 1;
    }
    return hits + (hay.startsWith(q) ? 8 : 0);
  }
  function mark(text, q) {
    if (!q) return esc(text);
    let out = '', i = 0;
    const low = text.toLowerCase();
    const spaced = q.replace('-', ' ');
    for (const ch of low.startsWith(spaced) ? spaced : q) {
      const at = low.indexOf(ch, i);
      if (at === -1) break;
      out += esc(text.slice(i, at)) + `<em>${esc(text[at])}</em>`;
      i = at + 1;
    }
    return out + esc(text.slice(i));
  }

  let rows = [], sel = 0, canFlip = false;

  function render(q = '', keep) {
    const ql = q.trim().toLowerCase();
    canFlip = !!flip?.offsetWidth;
    const commands = CMDS.filter(c => c.control !== flip || canFlip);
    if (ql) commands.push(...projects);
    if (ql === blogSource.t) commands.push(blogSource);
    const hit = ql
      ? commands.map(c => ({ c, s: score(ql, c) })).filter(x => x.s >= 0)
          .sort((a, b) => b.s - a.s).map(x => x.c)
      : commands;

    sel = Math.max(0, hit.indexOf(keep));
    rows = hit;
    list.scrollTop = 0;
    list.hidden = !hit.length;
    empty.hidden = !!hit.length;
    empty.querySelector('p').textContent = hit.length ? '' : '没有找到匹配项，试试这些关键词';
    input.setAttribute('aria-expanded', String(!!hit.length));
    if (hit.length) input.setAttribute('aria-activedescendant', 'cmdk-' + sel);
    else input.removeAttribute('aria-activedescendant');

    let html = '', g = '';
    hit.forEach((c, i) => {
      if (c.g !== g) { g = c.g; html += `<p class="cmdk-grp" role="presentation">${g}</p>`; }
      const hint = c.hint ? `<span class="hint">${esc(c.hint)}</span>` : '';
      html += `<div id="cmdk-${i}" class="cmdk-it" role="option" data-i="${i}" aria-selected="${i === sel}">
        <span class="ic" aria-hidden="true">${c.ic}</span>
        <span class="tx">${mark(c.t, ql)}</span>${hint}
      </div>`;
    });
    list.innerHTML = html;

    list.querySelectorAll('.cmdk-it').forEach(el => {
      el.addEventListener('click', () => exec(+el.dataset.i));
      el.addEventListener('mousemove', () => {
        if (sel !== +el.dataset.i) select(+el.dataset.i, false);
      });
    });
  }

  function select(i, scroll = true) {
    if (!rows[i]) return;
    document.getElementById('cmdk-' + sel).setAttribute('aria-selected', 'false');
    sel = i;
    const option = document.getElementById('cmdk-' + sel);
    option.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', option.id);
    if (scroll) option.scrollIntoView({ block: 'nearest' });
  }

  function exec(i) {
    if (!rows[i]) return;
    if (rows[i].control === flip && !flip?.offsetWidth) {
      render(input.value);
      return;
    }
    panel.close();
    rows[i].run();
  }

  // A shorter viewport can clip the active row. A layout change can also remove
  // the flip command, shifting indices even when the selected command survives.
  function syncLayout() {
    if (!panel.open) return;
    if (canFlip !== !!flip?.offsetWidth) {
      const onSuggestion = empty.contains(document.activeElement);
      render(input.value, rows[sel]);
      if (onSuggestion && empty.hidden) input.focus();
    }
    const option = list.querySelector('[aria-selected="true"]');
    if (option) option.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(syncLayout);
    observer.observe(list);
    if (flip) observer.observe(flip);
  } else {
    window.addEventListener('resize', syncLayout);
  }

  function openPanel() {
    // A resize can hide the home link while the dialog owns focus.
    const opener = document.activeElement;
    if (opener?.matches('#top nav [data-sec="cover"]')) {
      panel.addEventListener('close', () => {
        const focus = document.activeElement;
        if (!panel.open && !opener.offsetWidth && (focus === document.body || panel.contains(focus))) {
          document.querySelector('#top .bd')?.focus({ preventScroll: true });
        }
      }, { once: true });
    }
    input.value = '';
    panel.showModal();
    render();
  }

  window.addEventListener('keydown', e => {
    if (e.isComposing) return;
    const k = e.key.toLowerCase();
    if ((e.metaKey || e.ctrlKey) && k === 'k') {
      e.preventDefault();
      if (panel.open) panel.close();
      else openPanel();
      return;
    }
    if (!panel.open) return;
    if (k === 'tab') {
      const last = empty.hidden ? cancel : empty.lastElementChild;
      if (e.target === (e.shiftKey ? input : last)) {
        e.preventDefault();
        (e.shiftKey ? last : input).focus();
      }
      return;
    }
    if (e.target !== input || !rows.length) return;
    if (k === 'arrowdown') { e.preventDefault(); select(sel + 1); }
    else if (k === 'arrowup') { e.preventDefault(); select(sel - 1); }
    else if (k === 'enter') { e.preventDefault(); exec(sel); }
  });

  input.addEventListener('input', () => render(input.value));
  empty.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
    input.value = btn.textContent;
    render(input.value);
    input.focus();
    input.select();
  }));
  cancel.addEventListener('click', () => panel.close());
  panel.addEventListener('click', e => {
    if (e.target === panel) panel.close();
  });
  document.getElementById('cmdkBtn')?.addEventListener('click', openPanel);

  const isMac = /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);
  document.querySelectorAll('[data-mod]').forEach(el => {
    el.textContent = isMac ? '⌘K' : 'Ctrl K';
  });
})();
