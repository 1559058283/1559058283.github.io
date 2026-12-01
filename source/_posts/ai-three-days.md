---
title: AI 技术，三天不学就不用学了？
date: 2026-12-01 12:00:00
updated: 2026-12-01 12:00:00
tags:
  - AI 工程化
  - Agent
categories:
  - AI 工程化
description: 一个 AI 搜了五篇博客，为什么还是只有一份证据？
---

<p class="post-deck">一个 AI 搜了五篇博客，为什么还是只有一份证据？</p>

“AI 时代，只要你学得够慢，你就不用学了。”网上这个玩笑，我觉得可以讲得再具体一点：教程先收藏，过三天再看。运气好的话，新版本已经把那几步做成一个按钮了。

有些教程确实可以晚点看。如果每出一个新工具，我都花时间学它怎么用，等这一批工具换过一轮，我对这个行业的了解，到底多了多少？下一个工具可以完全陌生，但它想解决的问题，我不必从头认识。

假设我让一个 AI 查公司内部的老项目接口文档。它从内部知识库里翻出字段说明，再据此回答，这已经能解决一个很实际的问题：接口改了，可以先更新它查的文档。

可要是我换个问题，丢给它一个线上报错，问“这个报错的真正原因是什么”，事情就变了。它可能搜回来五篇博客，篇篇都给着同一套解法，点开一看，却全在互相抄几年前的一条过时回答。到了这一步，我想看的就是：它会把五个链接当成五份证据，还是会顺着线索，继续去翻官方 Issue 或源码？

<picture class="ai-timeline">
  <source media="(max-width: 640px)" srcset="/img/ai-three-days/timeline-narrow.png">
  <img src="/img/ai-three-days/timeline-wide.png" alt="今天试新工具时会问到的这些问题，这几年已经被一篇篇写出来了。三条线并行，并不表示这些工作彼此直接继承。圆点是论文，方块是产品公告，菱形是工程复盘。">
</picture>

*今天试新工具时会问到的这些问题，这几年已经被一篇篇写出来了。三条线并行，并不表示这些工作彼此直接继承。圆点是论文，方块是产品公告，菱形是工程复盘。*

## 五个链接，算几份证据？

还是刚才那两件事。查老项目接口说明，关键往往不在模型把文档背下来，而在它从哪里取材料。2020 年的检索增强生成（RAG）研究就把知识放在模型外面，需要时再取。接口改了，可以先更新文档，不必重新训练模型。

可要是问题变成追查一个报错的根因，只在内部文档里找就不够了。2021 年的 WebGPT 已让模型去操作文字浏览器：搜索、打开网页、收集出处，再写回答。今天试一款带联网或“深度研究”功能的助手，我还会问当年就能问的问题：它去了哪些网页，为什么最后引用这几个？

接下来就不只是把材料找齐，而是查到的内容会不会改变下一步。2022 年的 ReAct 提供了一种做法：允许模型做到一半出去查东西，看完再决定怎么做。比如它先找到一篇博客，发现里面只贴了解决方案却没写适用版本，于是转头去翻对应版本的 Issue 或变更记录。

材料从哪来、出处怎么收、查完以后下一步怎么定，并不是同一层能力。后面这些改进，也是如此。

有些事原本就有明确规矩。代码合入主分支前必须跑单测、过代码扫描，流程已经定好了，让模型每次重新想一遍要不要跑测试，只会多出一个可能犯错的地方。排查线上问题就不同：下一份值得看的日志或代码文件是什么，往往得看完上一份才知道。

Anthropic 后来把这个区别写得很朴素：工作流由代码规定执行路径，自主 Agent 则让模型根据当前情况选择下一步。两者可以并用。排查方向交给模型，提 PR 前跑构建和测试，这一步完全可以固定下来。

多个 Agent 一起干活，也适合这样看。有人让主 Agent 拆题，几个子 Agent 分头排查，再汇总线索。同时翻十个微服务的变更记录，几路并查有机会节省时间；核实一个有争议的报错根因，让五个角色依次发表看法，也替代不了其中一个去翻源码。

再看到新工具展示“十个 AI 工程师协作”，我更想弄清楚：他们分别拿到了什么上下文？负责 Review 的那个发现推理不对，能不能让前一步返工？

## 它说能帮我查告警、提 PR，究竟是哪一步变了？

以后某个助手说“现在能帮你查线上告警、顺手提个 PR 了”，我就知道该往哪儿看：是系统开放了接口，是原有工具接了进来，还是模型在操作原来的后台网页。“会调工具”“支持 MCP”“能操作电脑”，放在介绍里都很像在说更能干了，背后却是三件不同的事：

- **调用外部工具（Toolformer / 函数调用）**：2023 年，已有研究让模型自己学习何时调用工具；同年的函数调用，则让开发者向模型说明有哪些函数、需要什么参数，由应用真正去调 GitHub、Jira 或告警接口，再把结果交回来。到这里，模型已经有办法使用外部工具了。
- **跨应用复用接入（MCP）**：如果公司有一套内部日志库和监控系统，好几个 AI 工具都想连，每个工具分别写一次适配，仍然很费功夫。2024 年的 MCP 给提供工具的一方和使用它们的应用定了一套共同约定，同一份接入工作才有机会被多个工具复用。
- **直接操作屏幕（Computer Use）**：再往后，还会碰到根本没有开放接口的老旧内部后台。Computer Use 让模型通过屏幕去点、去填，也带来另一种失败：页面改版、弹窗挡住按钮，都可能让任务停下来。

材料找对了，也不等于它能在一长段输入里把关键信息找出来。2023 年的 Lost in the Middle 研究把关键信息在长输入中的位置换来换去，当时受测的模型在若干任务上对位置敏感，信息在中间时往往更差。所以新工具写着“能直接塞进几万行日志”，试用时我还想看：夹在正中间的那一行关键报错或配置，它找不找得到。这不是说所有模型永远找不到中间的信息，而是这件事值得单独试一下。

## 它说做完了，我怎么知道？

判断它做成了没有，同样要看清改的是哪一层。SWE-bench 给出了修软件问题的考题和判定方式；SWE-agent 则研究，如果给模型重新设计一套浏览代码、编辑文件、执行测试的界面，成绩会不会变化。一个提供怎么验收，一个改的是干活的条件。DeepSeek-R1 走的是另一条路：通过训练提升模型本身的推理能力。完成率提高了，证据要去不同的地方找。

回头看 Manus，也适合这样分开看，而不是用“套壳”两个字一笔勾掉。再读他们的上下文工程复盘，有些选择比“通用 Agent”这个名字更能说明问题。历史记录越来越长时，下一步该让模型重读哪些内容？哪些中间结果可以先放进文件系统？上下文前面的内容一变，还能不能复用之前的计算？这些会影响要等多久、花多少钱，以及做到后半段时，前面那条关键线索还找不找得到？

任务再拉长一点，还会碰到单次上下文装不下、必须拆成多个会话的问题。每个新会话默认都不知道上一段做到哪儿了，就像工程师换班却没留交接单。Anthropic 在讨论长程 Agent 的 Harness 时，靠的也不是指望模型自己记住，而是把进度文件、任务清单、Git 提交和验收脚本留在外面，让下一段会话能接着往下干。

新工具怎么点，可以等到真要用时再补。更值得留下来的，是任务怎么拆、结果怎么验证、经验怎么留下。

2023 年的 Voyager 让 Agent 在《我的世界》里探索，把做成一件事的办法存成可执行代码，下次还可以取出来用。系统能做的事情逐渐变多，并不需要因此更新模型参数。后来的 Agent Skills，则是由熟悉业务和工程规范的人把说明、脚本和参考材料整理好，交给 Agent 在相关任务里读取。一份做法可能是系统在尝试中积累的，也可能是人整理好交给它的。两者都有用，但“谁学会了什么”，答案并不一样。

所以碰到一款宣称“越用越懂你”的编程助手，我会做一个很小的检验。上周纠正过它一次：别只照抄博客里的老写法，先核对依赖版本；这周换个报错，它究竟只记得我习惯的代码风格，还是连核对版本和出处的做法也留下了？

下次再有一个助手说能替我排查问题，我大概还是会点进去，丢给它一个网上被抄烂的报错，让它找真正的根因。要是五篇博客最后都指向同一条过时的回答，我想看它会不会在结论里老老实实写一句：“我只找到一个来源。”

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
- 上下文工程：[Manus，上下文工程复盘](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus)
- 长程 Agent Harness：[Anthropic，Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
