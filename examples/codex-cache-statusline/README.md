# Codex 缓存状态栏

这个 stdio MCP 服务读取 Codex 传来的线程累计用量，计算已缓存输入 token 占总输入的比例。它不扫描聊天记录，也不调用模型。

[Codex 接入与版本限制](../../docs/mcp-projects/codex-cache-statusline.md) · [服务端](src/cache-stats-stdio.ts) · [协议测试](tests/cache-statusline.test.ts)

在本目录运行（Node.js ≥22.22、pnpm 11.14）：

```sh
pnpm install --frozen-lockfile
pnpm check
```
