# 缓存命中率与 Codex 页脚

`get_cache_stats` 计算传入的用量。页脚按对话 ID 读取 `PostModelRequest` 保存的最近一次采样。

[安装、调用与接入 Codex](../../../docs/mcp-projects/codex-cache-statusline.md)

在仓库根目录验证服务，需 Node.js ≥22.22 和 pnpm 11.14。

```sh
pnpm mcp:codex-cache-statusline:install
pnpm mcp:codex-cache-statusline:check
```
