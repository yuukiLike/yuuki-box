---
next: false
---

# 搭建并验证远程天气服务

**没有用户令牌的请求应返回 `401`，不消耗查询额度。** 授权后，再检查上海的天气、数据时间和来源。

## 准备独立天气工程

使用独立的 Supabase 测试项目。需 Supabase CLI、Deno、Codex CLI、HTTPS 前端和 WeatherKit 凭证。本站未部署此服务。

```bash
mkdir weather-service
cd weather-service
supabase init
supabase functions new weather-mcp
```

按文末「示例文件」里的路径放置代码。把 `YOUR_PROJECT_REF` 和 `YOUR_SUPABASE_PUBLISHABLE_KEY` 换成测试项目的引用和公开密钥。`config.toml` 只合并天气函数的设置。

## 登录与授权

项目地址为 `https://YOUR_PROJECT_REF.supabase.co`。在其后加 `/auth/v1` 是令牌签发方，加 `/functions/v1/weather-mcp` 是天气服务地址。客户端配置的服务地址、令牌的 `aud` 和资源元数据的 `resource` 必须一致。

1. 在 **Authentication → OAuth Server** 启用 OAuth 和动态客户端注册。Site URL 填前端地址，Authorization Path 填 `/oauth/consent`。允许该登录回调及授权参数。
2. JWT 签名选 ES256 或 RS256。访问下方发现文档，检查授权、令牌、注册端点和 PKCE 支持。
3. 前端安装 `@supabase/supabase-js@2.118.0`。同意页加载文末 HTML 和编译后的 `consent.ts`。按 `authorization_id` 取得请求方和权限，只跳转到 Supabase 返回的 `redirect_url`。

```text wrap
https://YOUR_PROJECT_REF.supabase.co/.well-known/oauth-authorization-server/auth/v1
```

动态注册只登记客户端和回调。用户还须登录并同意。示例的令牌 Hook 为带 `client_id` 的令牌设置天气服务受众，**仅适用于独立测试项目**。已有项目须保留现有 Hook 和 RLS，只为获批的天气客户端改写受众。

## 天气查询

在 Apple Developer 的 **Certificates, Identifiers & Profiles** 创建 WeatherKit Key、下载 `.p8` 并注册 Services ID。后端用私钥签发有效期十分钟的 Apple 令牌。私钥不得交给模型、前端或写入仓库。

每次查询分别请求天气数据和标识。缺字段、数据过期或上游失败时报告错误。示例不存原始天气，商业使用前另核对缓存、分发与收费条款。

## 注册工具

`get_current_weather` 只接收城市。用户 ID 来自已验证令牌的 `sub`，查询资格由数据库管理。

- **身份**　公开资源元数据供客户端发现授权入口。<mark class="caution">关闭网关的 JWT 检查后，函数内必须验证每个 MCP 请求。</mark>核对签名、签发方、接收方、有效期、客户端与用户身份。离线验签无法保证退出后令牌立即失效。
- **资格**　每次请求查表，立即撤销客户端授权还须查授权状态。`service_role` 会绕过 RLS，仅限后端执行固定查询。业务表不向 `anon` 和 `authenticated` 开放。
- **额度**　在同一事务中检查资格、预占额度，避免并发请求重复使用最后一次额度。按 UTC 日期计次，上游失败和重试也各计一次。

## 部署与验证

### 核对迁移和后端配置

```sh wrap
deno check --config supabase/functions/weather-mcp/deno.json supabase/functions/weather-mcp/index.ts
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase migration list
supabase db push --dry-run
```

确认目标项目正确、仅有本例两份迁移待执行，再运行 `supabase db push`。不要重置已有数据库。

在 **Authentication → Hooks → Custom Access Token Hook** 选中 `weather_access_token_hook`。由管理员用测试账号的 Auth 用户 ID 开通查询。

```sql wrap
insert into public.weather_access(user_id, enabled, daily_limit)
values ('替换为真实用户UUID', true, 20)
on conflict (user_id) do update set enabled = true, daily_limit = 20;
```

在 Edge Functions Secrets 中设置以下值。

- `WEATHER_MCP_URL` 为天气服务的完整公开地址。
- `CONSENT_ORIGIN` 为同意页的源，仅含协议、域名和可选端口。
- `APPLE_TEAM_ID`、`APPLE_KEY_ID`、`APPLE_SERVICE_ID` 为对应的 Apple 标识。
- `APPLE_PRIVATE_KEY_BASE64` 为完整 `.p8` 文件的 Base64，编码后仍须按私钥保管。

托管环境提供 `SUPABASE_URL` 和 `SUPABASE_SERVICE_ROLE_KEY`。后者只供后端使用。确认同意页已上线，再执行 `supabase functions deploy weather-mcp`。

### 验证无令牌请求

```sh wrap
curl -i -X POST \
  'https://YOUR_PROJECT_REF.supabase.co/functions/v1/weather-mcp' \
  -H 'Content-Type: application/json' \
  -d '{}'

curl -i \
  'https://YOUR_PROJECT_REF.supabase.co/functions/v1/weather-mcp/oauth-protected-resource'
```

第一个请求应返回 `401`，响应头指向第二个地址。第二个应返回 `200`，列出天气服务地址与签发方。缺少授权提示时检查网关配置，元数据返回 `404` 时检查函数名和路由。

### 连接 Codex

```sh wrap
codex mcp add weather --url https://YOUR_PROJECT_REF.supabase.co/functions/v1/weather-mcp
codex mcp login weather --scopes openid
```

在同一浏览器完成邮件登录。先拒绝连接，确认流程中止。再次登录并允许连接，在 Codex 的 `/mcp` 核对服务后发出请求。

> 用 weather 的 get_current_weather 查询上海当前天气。保留数据时间、摄氏度单位、Apple Weather 标识资源和来源链接，不要生成未来预报。

![上海天气示意。检查城市、时间、单位、Apple Weather 标识和可点击来源。](../../../site/public/diagrams/weather-mcp/04-result.svg)

检查实际画面能否看见 Apple Weather 标识、能否打开法律来源链接。仅在 JSON 中返回地址不足以通过验收。

<div class="heading-alias" id="6-验证失败分支" aria-hidden="true"></div>

### 检查失败分支

仅使用独立测试项目。不要上传真实令牌、私钥或完整请求头。测试后恢复账号配置。

- 令牌缺失、签名错误、已过期或接收方错误，预期 `401`。有效令牌但没有查询资格，预期 `403`。两种情况均不访问 Apple。
- 查询未支持的城市应失败。传入 `user_id` 不能改变身份。
- 剩一次额度时并发查询两次，只有成功预占的请求能访问 Apple。另一次返回 `QUOTA_EXCEEDED`。
- Apple 凭证错误、上游超时或数据过期时，返回 `WEATHER_UNAVAILABLE`，无需用户重新登录。

<div class="heading-alias" id="本次文档交付的验证记录" aria-hidden="true"></div>

示例通过了类型检查和 13 项 SDK 模拟请求检查。真实数据库迁移、并发额度、OAuth 回调、刷新与撤销、Apple 凭证和 Codex 来源显示仍待联调。上线前还需全局预算、网关限流和监控。

[Supabase OAuth Server](https://supabase.com/docs/guides/auth/oauth-server/getting-started) · [MCP 授权](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) · [Apple Weather 展示要求](https://developer.apple.com/weatherkit/)

## 示例文件

<div class="source-files">

`supabase/functions/weather-mcp/deno.json`

<!-- file: supabase/functions/weather-mcp/deno.json -->
```json wrap
{
  "imports": {
    "@modelcontextprotocol/server": "npm:@modelcontextprotocol/server@2.4.0",
    "@supabase/supabase-js": "npm:@supabase/supabase-js@2.118.0",
    "jose": "npm:jose@6.2.13",
    "zod": "npm:zod@4.3.6"
  },
  "compilerOptions": { "strict": true }
}
```

`supabase/migrations/202610260001_weather_access.sql`

<!-- file: supabase/migrations/202610260001_weather_access.sql -->
```sql wrap
create table public.weather_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default false,
  daily_limit integer not null default 20 check (daily_limit between 1 and 1000)
);

create table public.weather_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_day date not null,
  calls integer not null check (calls >= 0),
  primary key (user_id, usage_day)
);

alter table public.weather_access enable row level security;
alter table public.weather_usage enable row level security;
revoke all on public.weather_access, public.weather_usage from anon, authenticated;
grant select on public.weather_access to service_role;

-- 只有已经验证过用户身份的 Edge Function 能调用。
-- 一次事务完成资格检查和计数，避免并发请求穿透限额。
create function public.reserve_weather_call(p_user_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  max_calls integer;
  reserved integer;
  today_utc date := (current_timestamp at time zone 'UTC')::date;
begin
  select daily_limit into max_calls
    from public.weather_access
    where user_id = p_user_id and enabled
    for share;
  if max_calls is null then
    return 'denied';
  end if;

  insert into public.weather_usage as usage (user_id, usage_day, calls)
    values (p_user_id, today_utc, 1)
    on conflict (user_id, usage_day) do update
      set calls = usage.calls + 1
      where usage.calls < max_calls
    returning calls into reserved;

  if reserved is null then
    return 'quota_exceeded';
  end if;
  return 'allowed';
end;
$$;

revoke all on function public.reserve_weather_call(uuid)
  from public, anon, authenticated;
grant execute on function public.reserve_weather_call(uuid) to service_role;
```

`supabase/migrations/202610260002_weather_token_hook.sql`

<!-- file: supabase/migrations/202610260002_weather_token_hook.sql -->
```sql wrap
create function public.weather_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
as $$
declare
  claims jsonb := event->'claims';
begin
  if nullif(claims->>'client_id', '') is not null then
    claims := jsonb_set(
      claims,
      '{aud}',
      to_jsonb('https://YOUR_PROJECT_REF.supabase.co/functions/v1/weather-mcp'::text)
    );
  end if;
  return jsonb_build_object('claims', claims);
end;
$$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.weather_access_token_hook(jsonb)
  to supabase_auth_admin;
revoke execute on function public.weather_access_token_hook(jsonb)
  from public, anon, authenticated;
```

同意页 HTML

```html wrap
<main>
  <h1>连接天气服务</h1>
  <p id="status" role="status"></p>
  <form id="login" hidden>
    <label>邮箱 <input id="email" type="email" required autocomplete="email"></label>
    <button>发送登录邮件</button>
  </form>
  <section id="consent" hidden>
    <p id="client"></p>
    <p id="scopes"></p>
    <p>客户端将代表你查询天气。可用城市和调用额度由天气服务管理。</p>
    <button id="allow">允许连接</button>
    <button id="deny">拒绝</button>
  </section>
</main>
```

`web/consent.ts`

<!-- file: web/consent.ts -->
```ts wrap
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://YOUR_PROJECT_REF.supabase.co',
  'YOUR_SUPABASE_PUBLISHABLE_KEY',
);
const element = (id: string) => document.getElementById(id)!;
const status = element('status');
const authorizationId = new URL(location.href).searchParams.get('authorization_id');

async function loadConsent() {
  if (!authorizationId) {
    status.textContent = '缺少授权请求，请回到 Codex 重新连接。';
    return;
  }

  const { data: sessionData } = await supabase.auth.getSession();
  // 这里只决定显示登录还是同意页；权限由 Supabase 与后端重新验证。
  if (!sessionData.session) {
    element('login').hidden = false;
    return;
  }

  const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);
  if (error || !data) {
    status.textContent = '授权请求已失效，请回到 Codex 重新连接。';
    return;
  }
  if (!('authorization_id' in data)) {
    // 已同意的请求，由 Supabase 返回下一步地址。
    location.assign(data.redirect_url);
    return;
  }
  element('login').hidden = true;
  element('client').textContent = `请求连接的应用：${data.client.name}`;
  element('scopes').textContent = `账号信息范围：${data.scope || '未指定'}`;
  element('consent').hidden = false;
}

element('login').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!authorizationId) return;
  const returnTo = new URL('/oauth/consent', location.origin);
  returnTo.searchParams.set('authorization_id', authorizationId);
  const { error } = await supabase.auth.signInWithOtp({
    email: (element('email') as HTMLInputElement).value,
    options: { emailRedirectTo: returnTo.href },
  });
  status.textContent = error ? '发送失败，请稍后再试。' : '请在邮件中完成登录，再回到授权页面。';
});

async function decide(allow: boolean) {
  if (!authorizationId) return;
  const buttons = ['allow', 'deny'].map((id) => element(id) as HTMLButtonElement);
  buttons.forEach((button) => { button.disabled = true; });
  const { data, error } = allow
    ? await supabase.auth.oauth.approveAuthorization(authorizationId)
    : await supabase.auth.oauth.denyAuthorization(authorizationId);
  if (error || !data) {
    status.textContent = '没有完成连接，请重试或回到 Codex 重新发起。';
    buttons.forEach((button) => { button.disabled = false; });
    return;
  }
  location.assign(data.redirect_url);
}

element('allow').addEventListener('click', () => { void decide(true); });
element('deny').addEventListener('click', () => { void decide(false); });
await loadConsent();
```

`supabase/functions/weather-mcp/env.ts`

<!-- file: supabase/functions/weather-mcp/env.ts -->
```ts wrap
export function requireEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing server configuration: ${name}`);
  return value;
}
```

`supabase/functions/weather-mcp/weatherkit.ts`

<!-- file: supabase/functions/weather-mcp/weatherkit.ts -->
```ts wrap
import { importPKCS8, SignJWT } from 'jose';
import { z } from 'zod';
import { requireEnv } from './env.ts';

export const cities = {
  上海: { latitude: 31.2304, longitude: 121.4737 },
  北京: { latitude: 39.9042, longitude: 116.4074 },
  杭州: { latitude: 30.2741, longitude: 120.1551 },
} as const;
export type City = keyof typeof cities;

const timestamp = z.string().refine((value) => Number.isFinite(Date.parse(value)));
const appleResponse = z.object({
  currentWeather: z.object({
    asOf: timestamp,
    conditionCode: z.string().min(1),
    temperature: z.number(),
    temperatureApparent: z.number(),
    humidity: z.number().min(0).max(1),
    windSpeed: z.number().min(0),
    metadata: z.object({
      attributionURL: z.url(),
      expireTime: timestamp,
      units: z.literal('m'),
      temporarilyUnavailable: z.boolean().optional(),
    }),
  }),
});
const attributionResponse = z.object({
  'logoDark@2x': z.string().min(1),
  'logoLight@2x': z.string().min(1),
});

export class WeatherKitError extends Error {
  constructor(public readonly code: string, public readonly upstreamStatus?: number) {
    super(code);
  }
}

export async function createAppleToken(): Promise<string> {
  const team = requireEnv('APPLE_TEAM_ID');
  const service = requireEnv('APPLE_SERVICE_ID');
  const pem = atob(requireEnv('APPLE_PRIVATE_KEY_BASE64'));
  const key = await importPKCS8(pem, 'ES256');
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({})
    .setProtectedHeader({
      alg: 'ES256',
      kid: requireEnv('APPLE_KEY_ID'),
      id: `${team}.${service}`,
    })
    .setIssuer(team)
    .setSubject(service)
    .setIssuedAt(now)
    .setExpirationTime(now + 600)
    .sign(key);
}

async function appleJson(url: URL, token: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
    redirect: 'error',
  });
  if (!response.ok) throw new WeatherKitError('APPLE_HTTP_ERROR', response.status);
  return response.json();
}

function logoUrl(path: string): string {
  const url = new URL(path, 'https://weatherkit.apple.com');
  if (url.origin !== 'https://weatherkit.apple.com') {
    throw new WeatherKitError('INVALID_ATTRIBUTION_URL');
  }
  return url.href;
}

export async function getCurrentWeather(city: City) {
  const { latitude, longitude } = cities[city];
  const url = new URL(
    `https://weatherkit.apple.com/api/v1/weather/zh-Hans/${latitude}/${longitude}`,
  );
  url.searchParams.set('dataSets', 'currentWeather');
  url.searchParams.set('timezone', 'Asia/Shanghai');

  const token = await createAppleToken();
  const [rawWeather, rawAttribution] = await Promise.all([
    appleJson(url, token),
    appleJson(new URL('https://weatherkit.apple.com/attribution/zh-Hans'), token),
  ]);
  const { currentWeather: weather } = appleResponse.parse(rawWeather);
  const attribution = attributionResponse.parse(rawAttribution);
  if (weather.metadata.temporarilyUnavailable) {
    throw new WeatherKitError('APPLE_TEMPORARILY_UNAVAILABLE');
  }
  if (Date.parse(weather.metadata.expireTime) <= Date.now()) {
    throw new WeatherKitError('APPLE_DATA_EXPIRED');
  }
  const legalUrl = new URL(weather.metadata.attributionURL);
  if (legalUrl.protocol !== 'https:') throw new WeatherKitError('INVALID_LEGAL_URL');

  return {
    city,
    asOf: weather.asOf,
    timezone: 'Asia/Shanghai',
    conditionCode: weather.conditionCode,
    temperatureC: weather.temperature,
    feelsLikeC: weather.temperatureApparent,
    humidityPercent: Math.round(weather.humidity * 100),
    windSpeedKmh: weather.windSpeed,
    expiresAt: weather.metadata.expireTime,
    attribution: {
      provider: 'Apple Weather',
      legalUrl: legalUrl.href,
      logoDarkUrl: logoUrl(attribution['logoDark@2x']),
      logoLightUrl: logoUrl(attribution['logoLight@2x']),
    },
  };
}
```

`supabase/config.toml`

<!-- file: supabase/config.toml -->
```toml wrap
[functions.weather-mcp]
verify_jwt = false
```

`supabase/functions/weather-mcp/auth.ts`

<!-- file: supabase/functions/weather-mcp/auth.ts -->
```ts wrap
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { z } from 'zod';
import { requireEnv } from './env.ts';

const issuer = `${requireEnv('SUPABASE_URL')}/auth/v1`;
const audience = requireEnv('WEATHER_MCP_URL');
const keys = createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks.json`));
const invalidTokenCodes = new Set([
  'ERR_JWT_EXPIRED', 'ERR_JWT_CLAIM_VALIDATION_FAILED',
  'ERR_JWS_SIGNATURE_VERIFICATION_FAILED', 'ERR_JWS_INVALID',
  'ERR_JWT_INVALID', 'ERR_JOSE_ALG_NOT_ALLOWED',
  'ERR_JWKS_NO_MATCHING_KEY',
]);

export class Unauthorized extends Error {}

export async function verifyWeatherUser(token: string): Promise<string> {
  let payload;
  try {
    ({ payload } = await jwtVerify(token, keys, {
      issuer,
      audience,
      algorithms: ['ES256', 'RS256'],
      requiredClaims: ['sub', 'exp', 'iat', 'client_id'],
      clockTolerance: 5,
    }));
  } catch (error) {
    if (error instanceof Error && 'code' in error &&
        invalidTokenCodes.has(String(error.code))) {
      throw new Unauthorized();
    }
    throw error; // JWKS 网络故障等由上层返回 503，不误导用户反复登录。
  }

  if (payload.role !== 'authenticated' || payload.is_anonymous !== false ||
      typeof payload.client_id !== 'string' || !payload.client_id ||
      !z.uuid().safeParse(payload.sub).success) {
    throw new Unauthorized();
  }
  return payload.sub!;
}
```

`supabase/functions/weather-mcp/index.ts`

<!-- file: supabase/functions/weather-mcp/index.ts -->
```ts wrap
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { Unauthorized, verifyWeatherUser } from './auth.ts';
import { requireEnv } from './env.ts';
import { getCurrentWeather, WeatherKitError } from './weatherkit.ts';

const resource = requireEnv('WEATHER_MCP_URL');
const resourcePath = new URL(resource).pathname;
const metadataUrl = `${resource}/oauth-protected-resource`;
// Supabase 网关转发后的路由以函数名开头；也接受未剥离的公开路径。
const mcpPaths = new Set([resourcePath, '/weather-mcp']);
const metadataPaths = new Set([...mcpPaths].map((path) => `${path}/oauth-protected-resource`));
const consentOrigin = new URL(requireEnv('CONSENT_ORIGIN')).origin;
const supabaseUrl = requireEnv('SUPABASE_URL');
const admin = createClient(supabaseUrl, requireEnv('SUPABASE_SERVICE_ROLE_KEY'), {
  auth: { persistSession: false, autoRefreshToken: false },
});

function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', ...headers },
  });
}

function authenticationRequired(invalid = false) {
  return json({ error: 'authentication_required' }, 401, {
    'WWW-Authenticate': `Bearer resource_metadata="${metadataUrl}", scope="openid"` +
      (invalid ? ', error="invalid_token"' : ''),
  });
}

function toolError(code: string, message: string) {
  return {
    isError: true,
    content: [{ type: 'text' as const, text: `${code}: ${message}` }],
  };
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get('Origin');
  // 原生客户端通常没有 Origin；带 Origin 的请求必须来自允许的站点。
  // 此处不是通用浏览器 MCP 客户端的 CORS 实现。
  if (origin && origin !== consentOrigin) return json({ error: 'origin_denied' }, 403);

  const path = new URL(request.url).pathname;
  if (metadataPaths.has(path) && request.method === 'GET') {
    return json({
      resource,
      authorization_servers: [`${supabaseUrl}/auth/v1`],
      scopes_supported: ['openid'],
      bearer_methods_supported: ['header'],
    });
  }
  if (!mcpPaths.has(path)) return json({ error: 'not_found' }, 404);

  const match = request.headers.get('Authorization')?.match(/^Bearer\s+(\S+)$/i);
  if (!match) return authenticationRequired();

  let userId: string;
  try {
    userId = await verifyWeatherUser(match[1]);
  } catch (error) {
    if (error instanceof Unauthorized) return authenticationRequired(true);
    return json({ error: 'authentication_service_unavailable' }, 503);
  }

  const { data: access, error: accessError } = await admin
    .from('weather_access').select('enabled').eq('user_id', userId).maybeSingle();
  if (accessError) return json({ error: 'access_check_unavailable' }, 503);
  if (!access?.enabled) return json({ error: 'weather_access_denied' }, 403);

  const handler = createMcpHandler(() => {
    const server = new McpServer({ name: 'yuuki-weather', version: '0.1.0' });
    server.registerTool('get_current_weather', {
      title: '查询当前天气',
      description: '查询上海、北京、杭州的当前天气，返回数据时间、单位和 Apple 来源。' +
        '不支持未来预报；回答时保留时间、来源链接与标识资源。',
      inputSchema: z.object({ city: z.enum(['上海', '北京', '杭州']) }),
      annotations: { readOnlyHint: true, openWorldHint: true },
    }, async ({ city }) => {
      const { data: reservation, error } = await admin.rpc('reserve_weather_call', {
        p_user_id: userId, // 来自验证后的 token，绝不来自模型参数。
      });
      if (error) return toolError('ACCESS_UNAVAILABLE', '暂时无法检查额度，请稍后重试。');
      if (reservation === 'denied') return toolError('ACCESS_DENIED', '天气权限已停用。');
      if (reservation === 'quota_exceeded') {
        return toolError('QUOTA_EXCEEDED', '今日查询次数已用完，额度按 UTC 日期重置。');
      }
      if (reservation !== 'allowed') return toolError('ACCESS_UNAVAILABLE', '额度检查未完成。');

      try {
        const weather = await getCurrentWeather(city);
        return {
          structuredContent: weather,
          content: [{ type: 'text' as const, text: JSON.stringify(weather) }],
        };
      } catch (error) {
        // 仅记错误分类和上游状态，不记录 JWT、私钥或完整请求头。
        console.error('weather_fetch_failed', {
          code: error instanceof WeatherKitError ? error.code : 'UPSTREAM_OR_CONFIG_ERROR',
          status: error instanceof WeatherKitError ? error.upstreamStatus : undefined,
        });
        return toolError('WEATHER_UNAVAILABLE', '天气来源暂时不可用，请稍后再试。');
      }
    });
    return server;
  });

  return handler.fetch(request);
});
```

</div>
