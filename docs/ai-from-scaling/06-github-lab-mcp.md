# 用同一条断言验证 GitHub 修复

[mitt #124](https://github.com/developit/mitt/pull/124) 修复了监听器清理。检查 `off(type)` 后再触发事件，原监听器应被调用 **0 次**。

## 生成报告

需 Node.js ≥22.22、pnpm 11.14、Git 和 GitHub 网络。脚本使用固定提交、预设断言和候选补丁，不调用模型。

<mark class="caution">只运行已审阅的实验。</mark> Node 限制时间、内存和部分文件权限，仍能访问网络，无法隔离恶意代码。远端内容不能授权额外操作。

```sh
pnpm mcp:github-regression:install
pnpm mcp:github-regression:demo
```

打开终端给出的 `report.md`，核对三次 `run_check` 的测试指纹一致，源码仍匹配最近检查。

<div class="heading-alias" id="先看一份断言三个版本" aria-hidden="true"></div>

[![同一断言在基线触发 assertion_failed，在候选和官方参考通过。修改测试或源码后必须重新检查。](../../site/public/diagrams/ai-from-scaling/06-github-experiment.svg)](../../site/public/diagrams/ai-from-scaling/06-github-experiment.svg)

`reference_checked` 只覆盖当前断言。基线也通过，说明测试没抓到原问题。出现 `error`、超时或取消时，先查 `runs/` 日志。

## 增加一个边界检查

在 [demo.ts](../../examples/mcp/github-regression/src/demo.ts) 的 `const source` 回归函数末尾补一行，检查移除从未注册的事件。

```ts
assert.doesNotThrow(() => emitter.off('missing'));
```

重跑 `pnpm mcp:github-regression:demo`。三次判定应保持不变，测试指纹和回执应更新。脚本会恢复同一实验并替换测试，独立修改请另用数据目录。

<details>
<summary>基线、候选和参考代码来自哪里？</summary>

基线和候选都从 PR 的共同祖先开始，参考固定在 PR head。`demo.ts` 修改候选，`run_check` 保存回执，`get_experiment` 按当前指纹判定。`reveal_solution` 只要求基线和候选都检查过，失败也能揭示参考。

仓库在 2026-10-25 用 Node 24.15.0 记录过这组结果。

| 目标 | 版本 | 断言 |
| --- | --- | --- |
| 基线 | `f0f36b0` | `assertion_failed` |
| 候选 | 基线加补丁 | `passed` |
| 参考 | `53eb689` | `passed` |

[工具注册](../../examples/mcp/github-regression/src/server.ts) · [实验与报告](../../examples/mcp/github-regression/src/lab.ts) · [执行边界](../../examples/mcp/github-regression/README.md#执行边界)

</details>

<details id="接入-ai-客户端">
<summary>用 Pi 选择其他 PR</summary>

```sh
pnpm mcp:github-regression:build
pi mcp add yuuki-github-lab -- "$(command -v node)" \
  "$PWD/examples/mcp/github-regression/dist/src/stdio.js"
```

让宿主先读问题和旧代码，写断言复现失败，只改 `candidate`，再检查候选并对照官方修复。搜索结果需另行确认可运行。

`pnpm mcp:github-regression:check` 用临时仓库和模拟 API 做离线验证。

[客户端与实验目录](../../examples/mcp/github-regression/README.md)

</details>
