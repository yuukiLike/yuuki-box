# AI 与 Agent 工程学习路线

<div class="heading-alias" id="阅读入口" aria-hidden="true"></div>

## 学习路线

1. **模型与 Agent**　[预测下一个字](ai-from-scaling/01-understand-models.md) → [训练字符模型](ai-from-scaling/02-train-a-model.md) → [执行工具](ai-from-scaling/03-build-a-harness.md) → [验证结果](ai-from-scaling/04-experiments.md)。[两个离线实验](ai-from-scaling/README.md)可直接运行。
2. **MCP 工具**　[计算缓存命中率](mcp-projects/README.md) → [接入 Codex 页脚](mcp-projects/codex-cache-statusline.md)。[其他案例](mcp-projects/README.md#进阶与选修)按需选择。
3. **应用通信**　[跨进程读笔记](ai-communication/01-rpc.md) → [请求配对](ai-communication/02-json-rpc.md) → [接收事件](ai-communication/03-sse.md) → [工具调用](ai-communication/04-mcp.md) → [超时与取消](ai-communication/05-failure.md)。

[网站知识图与专题目录](../site/src/pages/index.astro) · [本地运行](../site/README.md#本地运行)

<div class="heading-alias" id="mcp-入门" aria-hidden="true"></div>
<div class="heading-alias" id="mcp-项目实战" aria-hidden="true"></div>
<div class="heading-alias" id="远程-mcp-与授权" aria-hidden="true"></div>
<div class="heading-alias" id="mcp-案例" aria-hidden="true"></div>
<div class="heading-alias" id="ai-搭子同行者" aria-hidden="true"></div>
<div class="heading-alias" id="ai-协作" aria-hidden="true"></div>
<div class="heading-alias" id="issue-工作流" aria-hidden="true"></div>
<div class="heading-alias" id="模型基础与推理缓存" aria-hidden="true"></div>
<div class="heading-alias" id="模型基础" aria-hidden="true"></div>
<div class="heading-alias" id="模型推理与-kv-cache" aria-hidden="true"></div>
<div class="heading-alias" id="agent-工程" aria-hidden="true"></div>
<div class="heading-alias" id="ai-开发实践" aria-hidden="true"></div>
<div class="heading-alias" id="ai-开发案例" aria-hidden="true"></div>
<div class="heading-alias" id="应用通信" aria-hidden="true"></div>

## 按任务选读

- [模型推理与 KV Cache](kv-cache/README.md) · 前缀复用、用量与[内存计算](../site/src/pages/labs/kv-memory.astro)
- [Agent 工程](agent-engineering/README.md) · 工具权限、Skills、Hooks、任务委托与 Computer Use
- [AI 开发案例](ai-practices/README.md) · 从复现到回归测试
- [Issue 自动化方案](issue-garden/README.md#workflow) · 批准、验证、审查和草稿交付，尚未启用
- [前端性能](frontend-foundations/README.md) · [Wasm 与 Worker](wasm/README.md)、[渲染](learning/rendering-performance.md)、[LabX 界面稳定性](learning/ui-stability.md)
- [语音交互](tts/README.md) · 合成、转写与人声检测
- [云端 Codex](codex-cloud/README.md) · [首次只读任务](codex-cloud/01-for-safe.md)
- [Windows 本地 AI](windows-local-ai/README.md) · [图像](windows-local-ai/01-qwen-image.md)与[音乐](windows-local-ai/02-ace-step-music.md)
- [阅读同步](learning/apple-reading-sync.md) · 本机记录与 Apple 账号同步

<details>
<summary>产品方向、架构研究与原型</summary>

先验证 Mac 本地 Agent 的模型请求、工具执行、审批和恢复，再扩展到多设备。[Harness 设计](architecture/mac-local-harness.md) · [首轮计划](plan/first-mac-loop.md)

五条 [Mac 原型路线](../examples/README.md)共用 Swift 子进程和 JSON 会话。构建与打包已有记录，真实模型、语音及性能仍待验证。界面和运行时方案见[取舍对照](../examples/COMPARISON.md)与[评估提案](architecture/technology-assessment.md)。

[Zed、Raycast 与 Warp](research/zed-raycast-warp.md) · [Zed 与 Rust](deep/2026-09-26-zed-pi-rust/README.md) · [简单与组合](deep/2026-09-26-simplicity-composition-complexity/README.md) · [实验构想](ai-ideas/02-five-new-directions.md)

</details>

## 附录

[模型附录](appendix/openai-api-models.md)按用途列价格、用法、来源，旧型、弃用和停用分列；核对于 2026-11-01。

<div class="heading-alias" id="rag" aria-hidden="true"></div>

[Retrieval-Augmented Generation（检索增强生成）](rag/README.md)：查询政策、核对出处、更新资料后重查。
