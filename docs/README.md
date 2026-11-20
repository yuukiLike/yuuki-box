# Yuuki Box：Agent 工程与案例

在 Mac 上构建 Agent 工作台：模型提出工具调用，运行时管理执行与权限，界面显示结果。远程设备接入在本地闭环之后。

## 阅读入口

[文档目录](../site/src/pages/index.astro) · [本地运行](../site/README.md#本地运行)。全文搜索需生产构建。

### MCP 入门

先运行[最简 demo](ai-from-scaling/00-minimal-mcp.md)，用[MCP 记录服务](ai-from-scaling/00-codex-mcp.md)接入 Codex 并保存、取回记录，再增加[天气 API](ai-from-scaling/07-weatherkit-mcp.md)。

选读：[TypeScript 技术栈](ai-from-scaling/extra-mcp-typescript.md) · [工具调用简史](ai-from-scaling/extra-tool-use-story.md)

<div class="heading-alias" id="mcp-项目实战" aria-hidden="true"></div>

### MCP 案例

[案例总览](mcp-projects/README.md)列出各项目的运行条件与产物。

音乐选修：[钢琴排练台](ai-from-scaling/07-music-space-mcp.md)与[舞台预演台](ai-from-scaling/08-music-photo-mcp.md)。

### 远程 MCP 与授权

[Supabase × WeatherKit](ai-communication/weather-mcp/README.md)：给天气服务增加登录与授权，区分用户凭证与 Apple 凭证。

<div class="heading-alias" id="ai-搭子同行者" aria-hidden="true"></div>

### AI 协作

<span id="issue-工作流"></span>

[Issue 自动化方案](issue-garden/README.md)：从批准任务到审查、验收与通知。本仓库尚未启用自动化。

<span id="模型基础与推理缓存"></span>

### 模型基础

先看[字符预测与上下文](ai-from-scaling/01-understand-models.md)，再[运行训练前后对照](ai-from-scaling/02-train-a-model.md)；训练不是 MCP／Agent 前置。

### 模型推理与 KV Cache

[模型请求](kv-cache/00-first-request.md)与[前缀复用](kv-cache/README.md) · [KV 内存计算器](../site/src/pages/labs/kv-memory.astro) · [Harness 请求装配](kv-cache/04-deepseek-harness.md) · [Pi 用量统计](kv-cache/05-pi.md)

### Agent 工程

先做离线 [Harness](ai-from-scaling/03-build-a-harness.md)，再[接真实模型](ai-from-scaling/04-experiments.md)；用单文件 [Skill](agent-engineering/03-skills-structure.md)复用流程，随后按需接 [MCP](agent-engineering/01-mcp-tool-source.md)、补[运行恢复](agent-engineering/05-harness-vertical-slice.md)。工程七项为未接入 runtime 的建议。

[API 指南](agent-engineering/openai-api.md)说明额度与调用入口；[多模态实验](agent-engineering/openai-api-projects.md)收录语音、图片、音乐方案和社区案例。

[Hooks](agent-engineering/hooks.md)先记录工具调用，再试无害命令拒绝。

[Computer Use](agent-engineering/computer-use.md)解释截图、AX、DOM 与执行器，再看 [cua_repl](agent-engineering/cua-repl.md)、[工具比较](agent-engineering/computer-use-ecosystem.md)与[误区自测](agent-engineering/computer-use-misconceptions.md)。

<div class="heading-alias" id="ai-开发实践" aria-hidden="true"></div>

### AI 开发案例

先选小型 [Issue 修复](ai-practices/02-issue-to-pr.md)、[审查核实](ai-practices/01-coderabbit-review.md)或[回归测试](ai-practices/05-test-generation.md)；[故障诊断](ai-practices/03-error-to-fix.md)、[安全修复](ai-practices/04-security-autofix.md)与[迁移](ai-practices/06-code-migration.md)作为进阶。

[开发工作流](ai-practices/your-workflow.md)用同一复现步骤核对修复前后结果。

### 应用通信

[跨进程读取笔记](ai-communication/01-rpc.md) → [请求、事件与工具调用](ai-communication/README.md) → [HTTP 断线重连](ai-communication/03-sse-http.md)。

### 前端性能

按问题选[缓存](frontend-foundations/README.md)、[Wasm／Worker](wasm/README.md)、[渲染](learning/rendering-performance.md)，用[十五场景](learning/harness-scenario-lab.md)追更新与响应。

[Map](../site/src/pages/labs/lookup.astro)、[Wasm](../site/src/pages/labs/wasm-bridge.astro)实验随课；跨模型与通信的联系看[联读指南](learning/ai-frontend-intersections.md)。

### 语音交互

从[第一句话](tts/让-Yuuki-开口说第一句话.md)到[转写、人声检测](tts/README.md)；[工作台语音接入](architecture/ai-and-speech-foundation.md)对照模型与语音组件的职责。

<div class="heading-alias" id="ai-探索选读" aria-hidden="true"></div>

### AI 探索

[五个实验方向](ai-ideas/02-five-new-directions.md)：故障调查、自动实验、模拟验收、规格驱动与知识整理。本项目的用法仍是构想。

### 架构研究

[产品研究](research/zed-raycast-warp.md)、[Zed／Rust](deep/2026-09-26-zed-pi-rust/README.md)、[简单与组合](deep/2026-09-26-simplicity-composition-complexity/README.md)；实现参考[示例](../examples/README.md)与[取舍对照](../examples/COMPARISON.md)。

[统一评估提案](architecture/technology-assessment.md)供系统比较，可从 GPUI、Swift 或 Web 开始。

### 项目设计与计划

[Harness 提案](architecture/mac-local-harness.md)说明进程、状态与恢复，[首轮计划](plan/first-mac-loop.md)拆阶段；历史状态按日期区分实现与待验。

### 云端 Codex

[`for-safe` 只读任务](codex-cloud/01-for-safe.md) · [云端环境与验证](codex-cloud/README.md) · [社区案例](codex-cloud/02-community.md)

### Windows 本地 AI

按 RTX 5060 Ti 16GB、i5-10400F、16GB 内存，从[本地基础](windows-local-ai/README.md)到 [Qwen Image](windows-local-ai/01-qwen-image.md)安装 ComfyUI 并完成出图；用 [ACE-Step](windows-local-ai/02-ace-step-music.md) 生成 30 秒配乐，观察显存和内存占用。

### 阅读同步

[阅读同步](learning/apple-reading-sync.md)：不登录也能在本机记录进度；跨设备同步使用 Apple 登录。

## 已确认的产品方向

状态记录：2026-09-26。五路线 MVP、DeepSeek Agent、持久会话、Whisper 扩展及十五场景已实现、构建、打包；真实 API、语音与性能未验。

以下为 **2026-09-26** 的方向与原型验证范围；“跳过测试和 computer-use”仅限当轮：

- 面向 Apple 生态，最终覆盖 Mac mini、MacBook Air、iPad 和 iPhone。
- 重视性能、简单，以及可以长期演进的结构。
- 自建模型调用与工具执行循环，掌控 Agent 运行时。
- 第一阶段只做 Mac 本地闭环，之后逐步增加远程设备。
- 以 Zed、Raycast 等产品为实现与交互参考。
- 并行实现五个 Mac MVP，验证 Rust/GPUI 等路线，通过任务列表、流式输出、语音与更新检查比较开发体验。
- 本轮允许跳过测试验证和 computer-use；实际保留编译、打包，不进行 GUI、录音与性能测量。

**Harness** 管上下文、工具、权限、运行状态、取消、用量与恢复；模型输出工具调用不代表机制已存在。

## 当前推荐，尚待原型验证

| 问题 | 当前建议 | 验证或重评条件 |
|---|---|---|
| Mac 界面 | 五条路线均已进入实验，暂不指定胜者 | 实际修改与使用，再按需要做相同负载的性能对照 |
| 运行时语言 | Swift 与 Rust 都是候选；保持 model/tool loop 不依赖具体 UI | 依据库、状态模型、平台集成与维护体验决定；可直接学习 Rust |
| 生命周期 | UI 与 Runner 分离，明确各阶段退出语义 | 需要关闭应用后继续运行时，验证独立 helper 管理 |
| 数据 | SQLite 保存状态和事件，普通文件保存大型产物 | 依据实际查询、写入、归档负载调整 |
| 工具扩展 | 先内建少量工具，保留清楚的输入输出契约 | 出现具体第三方接入需求时添加 MCP 等适配 |
| 多设备 | 一次运行属于一台执行主机，其他设备发送操作、订阅结果 | 完成本地恢复后再做认证、连接与事件补发 |

现有示例使用 Swift 子进程、DeepSeek、有限工具循环、写入审批和原子 JSON 会话；无常驻服务或 SQLite，五 UI 与后续 Rust 对照仍开放。

## 三项需要记住的调研结论

1. **Raycast 的架构有版本边界。** v1 的 React 扩展映射到 AppKit 控件；v2 已采用 Swift/AppKit 宿主、WKWebView/React UI、Node 与 Rust 的混合结构。相关官方 API 文档仍有旧描述，引用时必须标明上下文。[v1 工程文](https://www.raycast.com/blog/how-raycast-api-extensions-work)、[v2 工程文](https://www.raycast.com/blog/a-technical-deep-dive-into-the-new-raycast)
2. **Zed 的实现可以分开学习。** GPUI 解决绘制与交互，CRDT 解决并发文本编辑，Wasm 扩展与工具权限各有自己的边界。这些能力不必同时引入首版。[GPUI](https://zed.dev/blog/videogame)、[CRDT](https://zed.dev/blog/crdts)、[扩展能力](https://zed.dev/docs/extensions/capabilities)
3. **Warp 的结构化输出值得借鉴，公开范围也要看清。** 其 Block 模型把命令、输出和丰富内容组织起来；客户端已开源，但官方说明内置服务端 Harness 尚未开源。[Block 模型](https://www.warp.dev/blog/block-model-behind-warps-agentic-development-environment)、[仓库 FAQ](https://github.com/warpdotdev/warp/blob/master/FAQ.md)

流畅须测量输入工作量、长会话更新、主线程阻塞、输出积压与空闲能耗，不能从框架名推断。

## 现在可以直接开始的工作

**沿点击、事件追加与语音请求读一份示例。** Rust 可从 [GPUI](../examples/rust-gpui/README.md) 的 `Render`、`uniform_list`、`Context`、`notify()` 开始。

五应用含固定事件、任务、流式回答、审批、会话、导出及共享语音 helper；权限、识别、DeepSeek 未实际操作，更新仅查清单。 [examples 入口](../examples/README.md)

可填 DeepSeek key、练习目录，准备 whisper.cpp CLI／small 模型，沿模型流、审批、取消与转写学习；恢复、性能、分发仍属[开发计划](plan/first-mac-loop.md)。

## 事实与证据约定

- **需求确认**：已明确的项目目标与范围。
- **公开事实**：官方文章、文档或源码支持的陈述，紧邻来源链接。
- **本地观察**：本轮实际执行命令得到的环境信息，记录在开发计划中。
- **设计建议**：针对 Yuuki Box 的推断和取舍，需要通过实现与实验验证。
- **待验证**：未运行的性能测试、未确定的产品选择，以及公开资料无法确认的内部机制。

`main`／`master` 是变化的阅读入口；做实现决策或复用前记录提交、接口与许可证。

本项目无启动、FPS、内存、耗电或吞吐实测；性能数值须标为目标或来源测量。

## 文档如何继续维护

里程碑完成后更新计划与实测链接；取舍获接受才成决定，<mark class="caution">用例实际运行才记通过</mark>。

后续确认模型商、首批任务、最低系统和退出语义；不阻塞模拟事件与 UI 实验。

## 附录

[模型附录](appendix/openai-api-models.md)按用途列价格、用法、来源，旧型、弃用和停用分列；核对于 2026-11-01。

<div class="heading-alias" id="rag" aria-hidden="true"></div>

[Retrieval-Augmented Generation（检索增强生成）](rag/README.md)：查询政策、核对出处、更新资料后重查。
