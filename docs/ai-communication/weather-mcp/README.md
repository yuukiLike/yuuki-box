# 远程天气查询与授权

第一次在 Codex 查询上海天气，浏览器会显示请求方和权限。选择「拒绝」，连接就此中止。选择「允许连接」，Codex 用一次性授权码和 PKCE 校验材料换取用户令牌。

![天气服务的同意页示意，显示请求方、权限、用途以及拒绝和允许连接两个选项。](../../../site/public/diagrams/weather-mcp/02-consent.svg)

<div class="heading-alias" id="两段请求" aria-hidden="true"></div>

## 一次查询经过两次鉴权

1. **Codex → 天气服务**　天气服务验证 Supabase 签发的用户令牌、检查查询资格，并预占一次额度。
2. **天气服务 → WeatherKit**　后端用私钥签发 Apple 令牌，向 WeatherKit 查询当前天气。用户令牌只交给天气服务，Apple 私钥留在后端。

**允许连接后仍查不到天气**，先检查令牌是否过期。令牌可以续期，查询资格停用或额度用完时，重新登录也无法恢复查询。

<mark class="caution">本站未部署天气服务。</mark>示例只做过本地检查和模拟请求，真实账号、授权回调和 Apple 凭证尚未联调。
