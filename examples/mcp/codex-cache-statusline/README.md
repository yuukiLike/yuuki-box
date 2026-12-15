# Codex 缓存状态栏

这个 stdio MCP 服务用 `PostModelRequest` 的最近一次采样用量显示与 Pi 同口径的 `CH`，并沿用 Codex 主题色。

[安装与调用](../../../docs/mcp-projects/README.md) · [接入 Codex 页脚](../../../docs/mcp-projects/codex-cache-statusline.md) · [服务端](src/cache-stats-stdio.ts) · [协议测试](tests/cache-statusline.test.ts)

在仓库根目录运行（Node.js ≥22.22、pnpm 11.14）：

```sh
pnpm mcp:codex-cache-statusline:install
pnpm mcp:codex-cache-statusline:check
```
