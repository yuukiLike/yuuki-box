---
prev: false
next: false
---

# TypeScript 与缓存工具的参数校验

## 从输入到结果

给 [`get_cache_stats`](../mcp-projects/README.md) 传入总输入 200、命中 201。两个值都符合 `number` 类型，合在一起却无法表示真实用量。

<ol class="process-flow">
  <li><b>编译时</b>TypeScript 检查类型</li>
  <li><b>收到参数</b>Zod 检查非负整数</li>
  <li><b>进入回调</b>比较命中数与总数</li>
</ol>

| 总输入 / 命中 | 结果 |
| --- | --- |
| 200 / 100 | `hitRate: 0.5` |
| 0 / 0 | `hitRate: null` |
| 200 / 201 | 回调返回 `isError: true` |
| 200 / −1 | 输入校验拒绝，回调不执行 |

`inputSchema` 描述参数约束，`outputSchema` 描述成功结果。工具列表通过 JSON Schema 传输这些规则。TypeScript 类型在编译后擦除，运行时由 SDK 按注册的规则校验。

<details>
<summary>从源码定位三个检查点</summary>

1. [服务注册](../../examples/mcp/codex-cache-statusline/src/cache-stats-stdio.ts)用 `z.int().nonnegative()` 约束两个字段。
2. [计算函数](../../examples/mcp/codex-cache-statusline/src/cache.ts)处理字段关系和零分母。
3. [协议测试](../../examples/mcp/codex-cache-statusline/tests/cache-statusline.test.ts)用 SDK 的 Client 启动编译后的 stdio 服务，核对结果并关闭进程。

安装后运行 `pnpm mcp:codex-cache-statusline:check`，依次检查类型、编译并执行测试。

</details>
