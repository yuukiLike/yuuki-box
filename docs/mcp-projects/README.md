# MCP 案例

<div class="heading-alias" id="按成果选择" aria-hidden="true"></div>

## 按难度排序

在仓库根目录运行 `pnpm mcp:<案例>:<操作>`。案例名对应 `examples/mcp/<案例>/`，首次安装和接入步骤见各课。熟悉工具调用后，可从记录服务开始。

1. [最简 demo](../ai-from-scaling/00-minimal-mcp.md) · 验证工具调用与重启后取回记录。<br>
   `pnpm mcp:minimal:demo`
2. [MCP 记录服务](../ai-from-scaling/00-codex-mcp.md) · 在 Codex 跨会话存取记录，可用 Pi 取回同一份原文。<br>
   `pnpm mcp:codex-records:build`
3. [Codex 缓存状态栏](codex-cache-statusline.md) · 编译服务，在 Codex CLI 0.171.0 的实验页脚查看输入缓存命中率。<br>
   `pnpm mcp:codex-cache-statusline:build`
4. [本地天气 MCP](../ai-from-scaling/07-weatherkit-mcp.md) · 用离线样本筛选出门时段，实时查询需配置 WeatherKit。<br>
   `pnpm mcp:local-weather:offline`
5. [Blender MCP](../ai-from-scaling/05-blender-mcp.md) · 调用本机 Blender 生成托盘并导出 STL。<br>
   `pnpm mcp:blender-tray:demo`
6. [GitHub MCP](../ai-from-scaling/06-github-lab-mcp.md) · 用同一条回归断言验证修复，需 Git 和 GitHub 网络。<br>
   `pnpm mcp:github-regression:demo`

## 接入 Pi

各案例的客户端配置提供 `pi mcp add` 命令，使用 Pi 1.5.2 内置的 MCP 支持。先按案例安装并编译服务，再在仓库根目录执行登记命令。

- `pi mcp add` 默认写入用户配置，同名服务会更新。需要在受信任的项目中单独配置时，可加 `--local`。
- `pi mcp list` 连接并列出服务和工具。已打开的 Pi 会话先用 `/reload` 加载配置，再用 `/mcp` 检查连接。

[Pi MCP 接入文档](https://docs.pi.dev/latest/mcp#quick-setup)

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

两课共用 `pnpm mcp:piano-and-stage:demo` 生成场景，再用 `pnpm mcp:piano-and-stage:preview` 打开交互预览。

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
