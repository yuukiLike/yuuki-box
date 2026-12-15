# 工具失败与结果验证

<div class="heading-alias" id="offline-experiments" aria-hidden="true"></div>
<div class="heading-alias" id="第二十到三十五分钟-故意让工具失败" aria-hidden="true"></div>

## 1. 比较两次回答

在仓库根目录运行同一个离线脚本，第二次让参数缺少右花括号。

```bash
pnpm agent:tool-calling-harness:offline
pnpm agent:tool-calling-harness:offline --scenario bad-json
```

两次都到达 `run.answered`。检查 `calculate_total` 的 `tool.result`，只有第一次有计算回执。第二次在 `read_plan` 就收到 `tool_error`。

## 2. 比较工具拒绝和轮数上限

```bash
pnpm agent:tool-calling-harness:offline --scenario unknown-tool
pnpm agent:tool-calling-harness:offline --scenario loop
```

- **未知工具**　脚本请求未注册的 `run_shell`。程序拒绝并返回 `tool_error`。这里验证错误处理，无法据此判断真实模型会不会纠错。
- **反复请求**　脚本一直请求读取。四次读取都成功，程序仍因达到轮数上限返回 `limit_reached`，预期退出码为 1。

<details>
<summary>再做一次对照 · 把轮数上限降到 2</summary>

```bash
pnpm agent:tool-calling-harness:offline --scenario loop --max-rounds 2
```

`model.request` 和读取回执都从四条减为两条。终态仍为 `limit_reached`。保持任务和脚本不变，轮数只控制程序何时停止。

</details>

<div class="heading-alias" id="第三十五到四十五分钟-检查审批与取消" aria-hidden="true"></div>

## 3. 在审批时取消

用新的临时目录打开保存审批：

```bash
AI_CANCEL_DIR=$(mktemp -d)
pnpm agent:tool-calling-harness:offline --write-to "$AI_CANCEL_DIR/summary.md"
```

审批出现时按 `Ctrl+C`；应以 `run.cancelled` 结束，目录无新文件。

重跑输入 `y`，核对文件；写入后结束进程不会撤销文件。

真实调用取消后，本地停止；远端处理与计费仍须另查。

<div class="heading-alias" id="最后五分钟-用成果判断是否做对" aria-hidden="true"></div>

## 4. 核对实际交付

| 场景 | 终态 | 算出了余额吗 | 创建了文件吗 |
| --- | --- | --- | --- |
| 参数损坏 | `answered` | 未读取计划 | 未申请 |
| 默认运行 | `answered` | 20 元 | 写入被拒绝 |
| 批准保存到新文件 | `answered` | 20 元 | 需打开文件核对内容 |

<div class="heading-alias" id="前十分钟-接入真实模型" aria-hidden="true"></div>

<details id="live-model">
<summary>选读 · 用真实模型替换固定脚本</summary>

<mark class="caution">需要 DeepSeek API key，调用会产生用量。</mark> 保留相同的工具、审批和验收条件，只替换模型入口。

真实模式使用 DeepSeek Chat Completions，发送本实验的任务、工具定义、活动计划与本轮结果。

macOS zsh 中隐藏输入 key，避免写进命令历史：

```zsh
read -r -s 'DEEPSEEK_API_KEY?输入 DeepSeek API key: '
print
export DEEPSEEK_API_KEY
export DEEPSEEK_MODEL='deepseek-flash'
pnpm agent:tool-calling-harness:live
```

`DEEPSEEK_MODEL` 须支持工具调用；本例用 `deepseek-flash`、关闭 thinking、非流式、最多输出 512 tokens。字段以 [DeepSeek Chat Completions API](https://api-docs.deepseek.com/api/create-chat-completion/) 为准。

真实模型的步骤可能不同。达到 4 轮上限后，先查记录，需要时再增加：

```bash
pnpm agent:tool-calling-harness:live --max-rounds 6
```

请求限时 30 秒，网络、HTTP 或超时错误不自动重试；<mark class="caution">失败仍可能产生用量</mark>。结束后执行 `unset DEEPSEEK_API_KEY`。

</details>

<details>
<summary>迁移到代码修复</summary>

[同一条断言](06-github-lab-mcp.md)应在原版失败、候选版通过。还要核对修改范围和[测试是否变弱](../ai-practices/05-test-generation.md)。

</details>

[用 MCP 调用缓存工具](../mcp-projects/README.md) · [Agent 工程](../agent-engineering/README.md)
