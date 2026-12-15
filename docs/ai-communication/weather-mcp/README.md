---
prev:
  link: /mcp-projects/pr-review/
  label: PR 审查
---

# 远程天气 MCP 与授权

[本地天气](../../ai-from-scaling/07-weatherkit-mcp.md)搬到远端后，服务需要确认谁能查询、还有多少额度。这里用独立的 Supabase 工程，只查上海、北京、杭州的当前天气。

## 两段请求

[![Supabase 给客户端签发天气服务访问令牌。后端用私钥生成 Apple 令牌，只发给 WeatherKit。](../../../site/public/diagrams/weather-mcp/token-boundaries.svg)](../../../site/public/diagrams/weather-mcp/token-boundaries.svg)

## 实现步骤

1. [连接与授权](01-user-journey.md) · 允许或拒绝请求
2. [Supabase](02-supabase-auth.md) · 登录、同意页、资格与额度
3. [WeatherKit](03-apple-weatherkit.md) · 后端签名、查询和来源
4. [MCP 工具](04-mcp-server.md) · 在 Edge Function 中组合身份和查询
5. [连接 Codex](05-connect-and-verify.md) · 验证成功与拒绝路径

<details>
<summary>开始前准备</summary>

- 独立 Supabase 项目和承载 `/oauth/consent` 的 HTTPS 前端。已有项目需限定客户端，保留现有授权配置。
- Apple 开发者账号、WeatherKit 私钥、Team ID、Key ID 和 Services ID。
- Codex、Supabase CLI。后端用 Deno、MCP TypeScript SDK v2、Supabase JS v2 和 `jose`。

[Supabase OAuth Server](https://supabase.com/docs/guides/auth/oauth-server/getting-started)

</details>

## 这份教程的验证边界

<mark class="caution">文档站不部署天气服务。</mark> 代码做过本地检查和模拟请求，尚未用真实账号联调 Codex、Supabase 和 WeatherKit。图中界面和天气数值均为示意。

[查看验证记录](05-connect-and-verify.md#本次文档交付的验证记录)
