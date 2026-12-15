# 学习清单

## 当前 · 用 cache-stats 理解 MCP

- [ ] [调用缓存工具](docs/mcp-projects/README.md)　输入 200、命中 100 得到 `0.5`。改成命中 201，确认工具报告错误。
- [ ] [接入 Codex 页脚](docs/mcp-projects/codex-cache-statusline.md)　发一条消息，用同一次采样复算 `CH`。
- [ ] [对照报文](docs/ai-communication/04-mcp.md)　从 `tools/list` 找到资源地址，对比手动计算和自动刷新。换错 URI 后观察错误，再恢复原地址。

## 待学

- [ ] [参数校验](docs/ai-from-scaling/extra-mcp-typescript.md)　区分类型错误、输入校验与回调错误。
- [ ] [进度页脚](https://github.com/yuukiLike/mcp-box/blob/main/docs/codex-progress-statusline.md)　沿用 MCP Box 中的 `progress-footer.ts`，在终端确认固定文字，再对照两个线程和缺少快照的情况。比较单次与累计命中率。
- [ ] [PR 审查](docs/mcp-projects/pr-review.md)　用 LabX 跟踪提示词、资源和测试结果。
- [ ] [远程天气授权](docs/ai-communication/weather-mcp/README.md)　先查本地天气，再验证拒绝授权时不会访问上游。
