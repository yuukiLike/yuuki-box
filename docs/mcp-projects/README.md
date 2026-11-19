# MCP 案例

入门顺序：[最简 demo](../ai-from-scaling/00-minimal-mcp.md) → [记录服务](../ai-from-scaling/00-codex-mcp.md) → [本地 Apple 天气](../ai-from-scaling/07-weatherkit-mcp.md)。以下案例可独立运行。

## 按成果选择

- [Codex 缓存 Statusbar](codex-cache-statusline.md) 根据 Codex 线程用量生成输入缓存复用率；原生显示需 CLI 支持实验状态栏提供方。
- [Blender MCP](../ai-from-scaling/05-blender-mcp.md) 调整模型尺寸并导出 STL，需安装 Blender。
- [GitHub MCP](../ai-from-scaling/06-github-lab-mcp.md) 用同一断言验证修复，需 Git 和 GitHub 网络。
- [钢琴排练台](../ai-from-scaling/07-music-space-mcp.md) 从示例 MIDI 定位小节、独听声部并导出 GLB。
- [舞台预演台](../ai-from-scaling/08-music-photo-mcp.md) 调整舞台与机位并导出短片。

钢琴排练台与舞台预演台共用 MCP 服务和时间轴，可在同一预览页切换场景。

## 两套天气教程怎么选

**[本地天气 MCP](../ai-from-scaling/07-weatherkit-mcp.md)**：用离线样本筛选出门时段；实时查询需配置 WeatherKit。

**[远程天气 MCP](../ai-communication/weather-mcp/README.md)** 增加 Supabase/OAuth 与业务权限，需自行实现部署；<mark class="caution">真实联调未完成</mark>，先看[验证边界](../ai-communication/weather-mcp/README.md#这份教程的验证边界)。

各项目保留验证记录；启动、工具返回、产物正确分别检查。

<div class="heading-alias" id="想继续研究哪一层" aria-hidden="true"></div>

## 延伸方向

- 请求与响应怎样传递：读[应用通信](../ai-communication/README.md)。
- 谁决定何时调用工具：做 [Agent 入门](../ai-from-scaling/03-build-a-harness.md)。
- 如何接入自建执行循环：做[工具源与权限练习](../agent-engineering/README.md)。
- 为什么有 function calling、MCP 与 Skills：选读[工具调用简史](../ai-from-scaling/extra-tool-use-story.md)。

返回[Codex MCP 接入](../ai-from-scaling/00-codex-mcp.md) · [文档目录](../../site/src/pages/index.astro)。
