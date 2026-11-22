---
prev: false
next: false
---

# TypeScript 技术栈：MCP 工具的实现与校验

沿[最简 MCP 演示](00-minimal-mcp.md)的 `save_checkpoint` 和 `resume` 读源码：TypeScript 检查代码怎样使用数据，Zod 检查另一个进程实际传来的值。

## 依赖与编译

- **依赖**：[package.json](../../examples/mcp/minimal/package.json) 声明依赖和脚本。安装启用 [`--frozen-lockfile`](https://pnpm.io/cli/install#--frozen-lockfile)：按锁文件安装；需更新时，报错停止。
- **编译**：[tsconfig.json](../../examples/mcp/minimal/tsconfig.json) 启用严格类型检查，用 `tsc` 输出到 `dist/`。
- **运行**：`pnpm mcp:minimal:demo` 先编译，再由 Node.js 执行 `dist/src/demo.js`。

源码导入 `./client.js` 时，TypeScript 按 `NodeNext` 找到 `client.ts`；运行时 Node.js 加载编译后的 `client.js`。

## Zod 与运行时校验

`next: '   '` 符合 TypeScript 的 `string` 类型，却不符合「下一步不能为空」的规则。类型在编译后会被擦除；Zod 的 `z.string().trim().min(1)` 会在运行时去掉空白并拒绝空字符串。

1. **定义**：[contracts.ts](../../examples/mcp/minimal/src/contracts.ts) 用 Zod 声明输入和输出，再用 `z.infer` 推导 TypeScript 类型，不另写一套字段。
2. **输入**：[server.ts](../../examples/mcp/minimal/src/server.ts) 注册工具时传入 `inputSchema`。SDK 校验 `tools/call` 的实参，通过后才执行回调。
3. **输出**：[client.ts](../../examples/mcp/minimal/src/client.ts) 先处理工具错误，再用 `outputSchema.parse()` 校验 `structuredContent`。`resume` 只有在 `found: true` 时才返回 `note`。

`tools/list` 返回的工具定义用 JSON Schema 表示 `inputSchema`，不会传输 Zod 对象。Zod 是本例的实现选择，并非 MCP 的要求。[MCP 工具定义](https://modelcontextprotocol.io/specification/2026-07-28/server/tools#tool) · [Zod 文档](https://zod.dev/)

## 子进程与 stdio

[client.ts](../../examples/mcp/minimal/src/client.ts) 的 `withClient()` 用 `StdioClientTransport` 启动 `stdio.js` 子进程，入口由 [stdio.ts](../../examples/mcp/minimal/src/stdio.ts) 编译生成。客户端和服务端通过标准输入、输出交换 JSON-RPC 消息；服务端日志用 `console.error()` 写到 stderr，不混进协议消息。

```ts
try {
  await client.connect(transport);
  return await run(client);
} finally {
  await client.close();
}
```

`return await` 等调用完成或失败后再进入 `finally`，避免请求仍在等待时连接已关闭。消息格式与版本差异见[MCP 工具发现与调用](../ai-communication/04-mcp.md)。

## 验证工具行为

在仓库根目录检查类型并运行测试：

```bash
pnpm mcp:minimal:check
```

[server.test.ts](../../examples/mcp/minimal/tests/server.test.ts) 使用临时目录，通过真实 stdio 连接验证：

- **持久化**：重启服务仍能读回原文，替换一份记录不影响其他项目。
- **非法参数**：输入被拒绝，且不会写入文件。
- **结果区分**：`found: false` 表示没有记录；文件读写失败返回工具错误，不能当作正常的未找到。

记录服务用 Node 自带的 `node:test` 验证进程启动、连接计数与退出。[读一条真实 stdio 测试](00-codex-mcp.md#stdio-test)
