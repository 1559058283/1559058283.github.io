---
title: AI 技术，三天不学就不用学了？
date: 2026-12-01 12:00:00
updated: 2026-12-01 16:08:00
tags:
  - AI 工程化
  - Agent
categories:
  - AI 工程化
description: 一个 AI 搜了五篇文章，为什么还是只有一份证据？
---

<p class="post-deck">一个 AI 搜了五篇文章，为什么还是只有一份证据？</p>

“AI 时代，只要你学得够慢，你就不用学了。”网上这个玩笑，我觉得可以讲得再具体一点：教程先收藏，过三天再看。运气好的话，新版本已经把那几步做成一个按钮了。

最近刷屏的 Personal Agent（个人智能体）就是这样。这周大家还在抄 OpenClaw 的配置教程，下周又在试 Claude Cowork 或者大厂新推的个人助手。有些教程确实可以晚点看。如果每出一个新工具，我都花时间学它怎么装、怎么点，等这一批工具换过一轮，我对这个行业的了解，到底多了多少？下一个工具可以完全陌生，但它想解决的问题，我不必从头认识。

假设我让一个个人助手查我电脑里的本地笔记和工作文档。它从文件夹里翻出相关记录，再据此回答，这已经能解决一个很实际的问题：资料改了，可以先更新它查的文档。

可要是我换个问题，问“网上都说某个新工具的评测很强，这个说法最早出自哪里”，事情就变了。它可能搜回来五篇文章，篇篇都这么说，点开一看，却全在转述同一份发布稿。到了这一步，我想看的就是：它会把五个链接当成五份证据，还是会顺着引用，继续找那份原始评测？

<picture class="ai-timeline">
  <source media="(max-width: 640px)" srcset="/img/ai-three-days/timeline-narrow.png">
  <img src="/img/ai-three-days/timeline-wide.png" alt="今天试新工具时会问到的这些问题，这几年已经被一篇篇写出来了。三条线并行，并不表示这些工作彼此直接继承。圆点是论文，方块是产品公告，菱形是工程复盘。">
</picture>

*今天试新工具时会问到的这些问题，这几年已经被一篇篇写出来了。三条线并行，并不表示这些工作彼此直接继承。圆点是论文，方块是产品公告，菱形是工程复盘。*

## 五个链接，算几份证据？

还是刚才那两件事。查本地笔记和工作文档，关键往往不在模型把内容背下来，而在它从哪里取材料。2020 年的检索增强生成（RAG）研究就把知识放在模型外面，需要时再取。资料改了，可以先更新文档，不必重新训练模型。

可要是问题变成追查一个说法的出处，只在本地资料里找就不够了。2021 年的 WebGPT 已让模型去操作文字浏览器：搜索、打开网页、收集出处，再写回答。今天试一款带联网或“深度研究”功能的助手，我还会问当年就能问的问题：它去了哪些网页，为什么最后引用这几个？

接下来就不只是把材料找齐，而是查到的内容会不会改变下一步。2022 年的 ReAct 提供了一种做法：允许模型做到一半出去查东西，看完再决定怎么做。比如它先找到一篇发布稿，发现里面只说“评测表现优异”，却没说怎么测，于是转头去找原始评测。

材料从哪来、出处怎么收、查完以后下一步怎么定，并不是同一层能力。后面这些改进，也是如此。

有些事原本就有明确规矩。删本地文件、对外发邮件、超额报销加一级审批，这些步骤本来就该有固定确认，让模型每次重新“想一遍”要不要征求同意，只会多出一个可能犯错的地方。查资料就不同：下一份值得读的文件是什么，往往得看完上一份才知道。

Anthropic 后来把这个区别写得很朴素：工作流由代码规定执行路径，自主 Agent 则让模型根据当前情况选择下一步。两者可以并用。看今天的 Personal Agent 也能看出这道边界——比如 Claude Cowork 强调删除等不可逆操作前必须经过确认，而像 OpenClaw 这类偏自动化的工具允许后台定时执行，核心分歧其实还是：哪些步骤必须写死成规矩，哪些探索才敢交给模型。

多个 Agent 一起干活，也适合这样看。有人让主 Agent 拆题，几个子 Agent 分头调查，再汇总材料。同时查十家公司的公开资料，几路并查有机会节省时间；核实一句有争议的引文，让五个角色依次发表看法，也替代不了其中一个去翻原文。

再看到新工具展示“十个 AI 员工协作”，我更想弄清楚：他们分别拿到了什么信息？负责核查的那个发现引文不对，能不能让前一步返工？

## 它说能帮我整理邮件、改日程，究竟是哪一步变了？

以后某个 Personal Agent 说“现在能帮你整理邮件、改日程、处理订单了”，我就知道该往哪儿看：是软件开放了接口，是原有工具接了进来，还是模型在操作原来的界面。“会调工具”“支持 MCP”“能操作电脑”，放在介绍里都很像在说更能干了，背后却是三件不同的事：

- **调用外部工具（Toolformer / 函数调用）**：2023 年，已有研究让模型自己学习何时调用工具；同年的函数调用，则让开发者向模型说明有哪些接口、需要什么参数，由应用真正去调，再把结果交回来。到这里，模型已经有办法使用外部工具了。
- **跨工具复用接入（MCP）**：如果我常用的邮箱、日历和本地笔记，好几个 AI 助手都想连，每个助手分别适配一次，仍然很费功夫。2024 年的 MCP 给提供工具的一方和使用它们的应用定了一套共同约定，同一份接入工作才有机会被多个工具复用。
- **直接操作屏幕（Computer Use）**：再往后，还会碰到根本没有开放接口的软件或网页。Computer Use 让模型通过屏幕去点、去填，也带来另一种失败：页面改版、弹窗挡住按钮，都可能让任务停下来。

材料找对了，也不等于它能在一长段输入里把关键信息找出来。2023 年的 Lost in the Middle 研究把关键信息在长输入中的位置换来换去，当时受测的模型在若干任务上对位置敏感，信息在中间时往往更差。所以新工具写着“能读几十页合同或长报告”，试用时我还想看：夹在正中间的那条关键条款，它找不找得到。这不是说所有模型永远找不到中间的信息，而是这件事值得单独试一下。

## 它说做完了，我怎么知道？

判断它做成了没有，同样要看清改的是哪一层。SWE-bench 给出了修软件问题的考题和判定方式；SWE-agent 则研究，如果给模型重新设计一套浏览代码、编辑文件、执行测试的界面，成绩会不会变化。一个提供怎么验收，一个改的是干活的条件。DeepSeek-R1 走的是另一条路：通过训练提升模型本身的推理能力。完成率提高了，证据要去不同的地方找。

任务再拉长一点——比如让一个 Personal Agent 挂在后台断断续续干一整天，还会碰到单次上下文装不下、必须拆成多个会话的问题。每个新会话默认都不知道上一段做到哪儿了，就像工程师换班却没留交接单。Anthropic 在讨论长程 Agent 的 Harness（运行脚手架）时，靠的也不是指望模型自己记住，而是把进度文件、任务清单、版本记录和验收步骤留在模型外面，让下一段会话能接着往下干。

新工具怎么点，可以等到真要用时再补。更值得留下来的，是任务怎么拆、结果怎么验证、经验怎么留下。

2023 年的 Voyager 让 Agent 在《我的世界》里探索，把做成一件事的办法存成可执行代码，下次还可以取出来用。系统能做的事情逐渐变多，并不需要因此更新模型参数。后来的 Agent Skills，则是由熟悉业务的人把说明、脚本和参考材料整理好，交给 Agent 在相关任务里读取。一份做法可能是系统在尝试中积累的，也可能是人整理好交给它的。两者都有用，但“谁学会了什么”，答案并不一样。

所以碰到一款宣称“越用越懂你”的个人助手，我会做一个很小的检验。上周纠正过一条引用；这周换个题目，它究竟只记得我喜欢用表格，还是连核对出处的做法也留下了？

下次再有一个助手说能替我做调研，我大概还是会点进去，给它一个被报道过很多次的说法，让它找最早的出处。要是五篇文章最后都指向同一份发布稿，我想看它会不会在报告里老老实实写一句：“我只找到一个来源。”

至于新版的按钮挪到了哪儿，教程可以晚三天看。

---

### 参考资料

**知识和证据**
- 检索增强生成（RAG）：[Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401)
- WebGPT：[WebGPT: Browser-assisted question-answering with human feedback](https://arxiv.org/abs/2112.09332)
- Lost in the Middle：[Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172)

**行动和经验**
- ReAct：[ReAct 项目与论文](https://react-lm.github.io/) · [ReAct 论文](https://arxiv.org/abs/2210.03629)
- Toolformer：[Toolformer 论文](https://arxiv.org/abs/2302.04761)
- Voyager：[Voyager 论文](https://arxiv.org/abs/2305.16291)
- 函数调用：[OpenAI，Function calling](https://openai.com/index/function-calling-and-other-api-updates/)
- Computer Use：[Anthropic，Computer use](https://www.anthropic.com/news/3-5-models-and-computer-use)
- MCP：[Anthropic，Introducing the Model Context Protocol](https://www.anthropic.com/news/model-context-protocol)
- Agent Skills：[Anthropic，Agent Skills 设计说明](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills)

**验收和持续工作**
- SWE-bench：[SWE-bench 论文](https://arxiv.org/abs/2310.06770)
- SWE-agent：[SWE-agent 论文](https://arxiv.org/abs/2405.15793)
- 工作流与自主 Agent：[Anthropic，Building effective agents](https://www.anthropic.com/research/building-effective-agents)
- DeepSeek-R1：[DeepSeek-R1 论文](https://arxiv.org/abs/2501.12948)
- 多 Agent 研究系统：[Anthropic，多 Agent 研究系统复盘](https://www.anthropic.com/research/multi-agent-research-system)
- 长程 Agent Harness：[Anthropic，Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
