# 1 · 天气服务的连接与授权流程

## 用户看到的四步

<ol class="process-flow">
  <li><b>添加服务</b>在 Codex 点连接</li>
  <li><b>登录</b>浏览器确认身份</li>
  <li><b>授权</b>核对请求方和权限</li>
  <li><b>查询</b>回到对话查上海天气</li>
</ol>

[![浏览器打开同意页，用户可允许或拒绝。](../../../site/public/diagrams/weather-mcp/02-consent.svg)](../../../site/public/diagrams/weather-mcp/02-consent.svg)

选择拒绝，连接就停在授权页。允许后，天气服务还会检查用户资格和额度。密码只在登录页输入。

<details>
<summary>从首次连接到拿到令牌</summary>

1. 天气服务返回 `401` 和资源元数据地址。Codex 据此找到 Supabase 授权服务器。
2. 浏览器打开 `/oauth/consent`，网站根据 `authorization_id` 显示真实请求方。用户同意后，Supabase 将一次性授权码送回客户端。
3. Codex 用授权码和 PKCE 校验材料换取访问令牌，带上令牌重新请求天气服务。

[连接界面](../../../site/public/diagrams/weather-mcp/01-connect.svg) · [MCP HTTP 授权](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) · [两段请求示意](../../../site/public/diagrams/weather-mcp/03-request.svg)

</details>

<details>
<summary>授权成功后仍查不到天气</summary>

- 用户令牌过期，有刷新凭证时尝试续期。撤销或刷新失败后重新连接。
- 资格停用或额度耗尽，显示开通状态或恢复时间。
- Apple 暂不可用，报告上游故障，无需用户重新登录。

[令牌刷新](https://supabase.com/docs/guides/auth/oauth-server/oauth-flows#refresh-token-flow) · [故障验证](05-connect-and-verify.md#6-验证失败分支)

</details>
