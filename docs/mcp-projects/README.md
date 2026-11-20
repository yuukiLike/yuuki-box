# MCP 案例

<div class="heading-alias" id="按成果选择" aria-hidden="true"></div>

## 按难度排序

1. [最简 demo](../ai-from-scaling/00-minimal-mcp.md)：不接模型，验证工具调用与重启后取回记录。
2. [MCP 记录服务](../ai-from-scaling/00-codex-mcp.md)：接入 Codex，在不同会话中保存与取回记录。
3. [Codex 缓存状态栏](codex-cache-statusline.md)：在 Codex CLI 0.171.0 的实验页脚查看输入缓存命中率。
4. [本地天气 MCP](../ai-from-scaling/07-weatherkit-mcp.md)：先用离线样本筛选出门时段，实时查询需配置 WeatherKit。
5. [Blender MCP](../ai-from-scaling/05-blender-mcp.md)：调用 Blender 生成模型并导出 STL，需安装 Blender。
6. [GitHub MCP](../ai-from-scaling/06-github-lab-mcp.md)：用同一断言验证修复，需 Git 和 GitHub 网络。

## 进阶与选修

<div class="heading-alias" id="两套天气教程怎么选" aria-hidden="true"></div>

<details>
<summary>远程天气与授权</summary>

[远程天气 MCP](../ai-communication/weather-mcp/README.md)在本地天气之后增加 Supabase 登录、OAuth 与业务权限。不依赖 Blender 或 GitHub 案例，需自行实现部署；<mark class="caution">尚未完成真实联调</mark>，见[验证边界](../ai-communication/weather-mcp/README.md#这份教程的验证边界)。

</details>

<details>
<summary>音乐选修</summary>

- [钢琴排练台](../ai-from-scaling/07-music-space-mcp.md)：定位小节、独听声部。
- [舞台预演台](../ai-from-scaling/08-music-photo-mcp.md)：调整三维场景并导出预演图。

</details>

<div class="heading-alias" id="想继续研究哪一层" aria-hidden="true"></div>
<div class="heading-alias" id="延伸方向" aria-hidden="true"></div>

<details>
<summary>实现与背景选读</summary>

- [TypeScript 技术栈](../ai-from-scaling/extra-mcp-typescript.md)：校验、编译、进程通信与测试。
- [工具调用简史](../ai-from-scaling/extra-tool-use-story.md)：从 ReAct 到 MCP 与 Skills。
- [应用通信](../ai-communication/README.md)：理解请求与响应。
- [Agent 入门](../ai-from-scaling/03-build-a-harness.md)：搭建工具调用循环。
- [工具源与权限练习](../agent-engineering/README.md)：接入工具并限制调用范围。

</details>
