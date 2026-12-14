# 模型与 Agent 入门

“小猫吃”后面更可能是哪个字？“摘要已保存”又要怎样证明？前两课用概率检验预测，后两课用工具回执和文件检验行动。字符模型只负责第一个实验，第二个实验用固定脚本模拟模型回复。

## 四小时跨专题路线

每课约 50 分钟，另留 10 分钟复核和休息。四课都能离线完成。熟悉字符预测时，可以从第三课开始。

1. [预测与上下文](01-understand-models.md)　给出“小猫吃”和“小鸟吃”。只看最后一个字，两次预测能不同吗？
2. [训练字符模型](02-train-a-model.md)　固定上下文长度，增加训练轮数。比较训练句和验证句上的损失，找出一个仍会犯的错。
3. [搭建工具调用循环](03-build-a-harness.md)　核算活动预算。找出模型提议、程序执行和结果回传的三条证据。
4. [验证任务结果](04-experiments.md)　让工具失败、反复请求或中途取消。分别判断是否给出了回答、是否算出余额、是否创建了文件。

<div class="heading-alias" id="我们会做出什么" aria-hidden="true"></div>

<div class="heading-alias" id="开始前准备" aria-hidden="true"></div>

## 实验产物

网页中的概率、损失和工具回执来自仓库的离线实验。复现需要 Node.js ≥22.22 与 pnpm 11.14，在仓库根目录运行。两个脚本只用 Node.js 标准库。

- [字符模型](labs/tiny-model.mjs)输出预测概率和生成短句。用 `--save` 可保存参数。
- [工具循环](labs/harness.mjs)输出预算计算、保存审批和最终回答。默认不写文件。

```bash
pnpm model:train-character-model
pnpm agent:tool-calling-harness:offline
```

<details>
<summary>选读 · 用真实模型替换脚本</summary>

[接入真实模型](04-experiments.md#live-model)需要 DeepSeek API key，会发送任务和工具结果并产生用量。保留同一组工具和验收标准，再比较动作顺序。

</details>

<div class="heading-alias" id="学完以后检查什么" aria-hidden="true"></div>

## 验收标准

- 固定同一个模型，对比“猫吃”和“鸟吃”的概率。再固定输入，对比训练前后的概率。
- 能沿着 `assistant.tool_calls → 本地执行 → tool 结果 → 下一轮模型请求` 追踪一次任务。
- 能让保存请求被拒绝，也能经审批后创建文件，并核对文件内容。
- 能区分模型回答结束、工具执行成功，以及用户任务确实完成。

<div class="heading-alias" id="mcp-练习怎么选" aria-hidden="true"></div>
<div class="heading-alias" id="音乐-mcp选修" aria-hidden="true"></div>
<div class="heading-alias" id="音乐-mcp" aria-hidden="true"></div>
<div class="heading-alias" id="番外工具调用怎样长成-agent" aria-hidden="true"></div>

## MCP 练习路线

选修从[最简 demo](00-minimal-mcp.md)开始，观察工具发现、保存文件和重启取回。熟悉工具调用后，可直接用[记录服务](00-codex-mcp.md)让 Codex 在新会话里取回同一份记录。[MCP 案例顺序](../mcp-projects/README.md)

<div class="heading-alias" id="学完以后接到哪里" aria-hidden="true"></div>

## 延伸方向

Transformer 实现可先复习 [Attention 与 KV Cache](../kv-cache/02-attention-and-kv.md)，再参考 Karpathy 的 [makemore](https://github.com/karpathy/makemore) 从字符模型走到神经网络结构。

接入 Yuuki 读[共享运行时](../../examples/shared/runtime/README.md)与[可取消和恢复的运行](../agent-engineering/05-harness-vertical-slice.md)。MCP 用 Markdown 持久化；最简 demo 清理临时记录，Codex 保留日常记录。小型 Harness 事件仅存在内存与终端，持久化和恢复留到工程专题。

[文档目录](../../site/src/pages/index.astro)
