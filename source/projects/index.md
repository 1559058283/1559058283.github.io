---
title: 作品集
date: 2026-04-20
description: 我做了两个开源工具。Agent Memory 在本地保存开发进度，Agent Mempool 帮我在 Mac 上把选好的会话交给另一个助手。
type: projects
---

# 我做的工具

<span>关掉对话，明天怎么接着做？</span><span>换个助手，哪些记录该交给它？</span>

## Agent Memory

用命令行或 MCP 在本地记下开发进度。回到原来的工作树和分支，运行 `mem boot` 就能看到上次做到哪儿、下一步做什么。

<div class="tool-actions">
<a href="https://github.com/1559058283/agent-memory" aria-label="在 GitHub 查看 Agent Memory">GitHub ↗</a>
<details>
<summary>看命令示例</summary>
<p>今天查完分页，明天补测试。装好工具后，在项目里初始化，记下进度。下次回来运行最后一行。</p>
<pre><code>mem init
mem checkpoint \
  --done "已核对分页" \
  --next "补空结果测试"
mem boot</code></pre>
</details>
</div>

## Agent Mempool

在 Mac 上预览会话，挑出要交接的片段。选好项目和接收方，再交给下一个助手。

<div class="tool-actions">
<a href="https://github.com/1559058283/agent-mempool" aria-label="在 GitHub 查看 Agent Mempool">GitHub ↗</a>
<details>
<summary>看交接示例</summary>
<p>比如请另一个助手补分页测试。你可以只选复现步骤和排查结论，先预览，再确认。这份记录只供对方领取一次。</p>
</details>
</div>

## 这个博客

我用 Hexo 和 Butterfly 写这个站，现在通过 GitHub Actions 发布到 GitHub Pages。四月的建站笔记保留了当时用云服务器部署的过程。

[建站笔记](/2026/04/20/blog-build-guide/)　[博客源码 ↗](https://github.com/1559058283/1559058283.github.io)　[联系我](/about/#联系)
