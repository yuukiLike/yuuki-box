# Apple 天气 MCP：从查询天气到安排出门

先取回一份带数据时间的真实预报，再用它筛选出门时段。需 Node.js ≥22.22、pnpm 11.14、Apple 开发者会员和网络。[WeatherKit](https://developer.apple.com/weatherkit/)

<div class="heading-alias" id="3-准备你的-apple-配置" aria-hidden="true"></div>

## 准备 Apple 配置

在 Apple Developer 注册 Services ID，创建启用 WeatherKit 的 Key 并下载 `.p8`。记下 Team ID、Key ID 和完整的 Services ID。[Apple 配置说明](https://developer.apple.com/help/account/capabilities/create-a-services-identifier-and-private-key-for-weatherkit/)

在 `examples/mcp/local-weather` 创建配置文件。

```bash
cp -n .env.example .env
cp -n locations.example.json locations.json
```

- `.env` 填 `APPLE_TEAM_ID`、`APPLE_KEY_ID`、`APPLE_SERVICE_ID`。`APPLE_PRIVATE_KEY_PATH` 和 `WEATHERKIT_LOCATIONS_FILE` 分别填 `.p8` 与 `locations.json` 的绝对路径，含空格的路径加双引号。
- `.p8` 只下载一次，保存在本机私人目录。将 `.env` 和 `.p8` 的权限设为 `600`，私钥内容留在本机。
- `locations.json` 填需要查询的地点。名称唯一，经纬度用 WGS84，时区用 IANA 名称，例如 `Asia/Shanghai`。

## 查询真实天气

在 `yuuki-box` 仓库根目录安装依赖并查询一个配置地点。

把「上海」换成 `locations.json` 中的名称。

<div class="example-pair">

```bash title="运行命令" frame="code" wrap
pnpm mcp:local-weather:install
pnpm mcp:local-weather:live 上海
```

```text title="核对返回字段" wrap
source.mode = live
source.provider = Apple Weather
current.asOf · source.fetchedAt
```

</div>

`current.asOf` 是天气数据时间，`source.fetchedAt` 是本次获取时间。

<div class="heading-alias" id="5-接入已有客户端让它帮助安排一天" aria-hidden="true"></div>

## 接入客户端

Codex 或 Claude Desktop 可按示例 README 登记已编译的服务。[客户端配置](../../examples/mcp/local-weather/README.md#接入客户端)

### 接入 Pi

查询通过后，用绝对路径登记。以下以 `~/codex/yuuki-box` 为例，按实际克隆位置替换路径。

```bash
pi mcp add weatherkit -- "$(command -v node)" \
  "--env-file=$HOME/codex/yuuki-box/examples/mcp/local-weather/.env" \
  "$HOME/codex/yuuki-box/examples/mcp/local-weather/dist/src/stdio.js"
```

已打开的 Pi 会话用 `/reload` 加载登记项，再用 `/mcp` 确认连接。

### 筛出门时段

```text
在上海找未来三天当地 09:00–18:00 内连续两小时的散步时段。
降雨概率不超过 20%，风速不超过 15 km/h。
给出候选时段、逐小时依据和 Apple Weather 来源。没有匹配时直接说明。
```

验收时核对地点的当地时区、时段是否连续、每小时是否满足条件。展示天气时需保留 Apple Weather 标识和来源法律链接，标识须在支持图像的宿主中核对。[Apple 署名要求](https://developer.apple.com/weatherkit/#apple-weather-and-third-party-attribution)

<details>
<summary>查询与筛选源码</summary>

**启动天气服务**

客户端启动 stdio 入口。`loadConfig()` 读取地点配置与本机私钥，返回的签名函数用于创建 WeatherKit 实例。[stdio.ts](../../examples/mcp/local-weather/src/stdio.ts:6)

```ts
serveStdio(async () => {
  const { locations, getToken } = await loadConfig();
  return createServer(new WeatherKit({ getToken }), locations);
}, { onerror: error => { console.error(error.message); process.exitCode = 1; } });
```

**接收出门时段查询**

`find_outdoor_windows` 按名称查找已配置的地点，取得预报后执行筛选。客户端取消调用时，取消信号会传到天气请求。[server.ts](../../examples/mcp/local-weather/src/server.ts:50)

```ts
server.registerTool('find_outdoor_windows', {
  description: '按降雨概率、风速、体感温度、UV、白天和当地时间筛选连续出门时段，返回每小时依据。默认筛选未来 72 小时内的整小时。不是运动安全评估，不含预警或空气质量。保留来源署名。',
  inputSchema: windowInputSchema,
  outputSchema: windowsSchema,
  annotations: readOnly,
}, async (criteria, context) => result(async () => {
  const location = locate(criteria.location);
  const snapshot = await weather.get(location, criteria.refresh, context.mcpReq.signal);
  return findWindows(makeReport(snapshot, location, weather.now(), 73, 10), criteria);
}));
```

**签名和请求 WeatherKit**

`getToken()` 用本机的 `.p8` 私钥签发有效期 30 分钟的 JWT，并提前一分钟续签。[config.ts](../../examples/mcp/local-weather/src/config.ts:45)

```ts
async function getToken(now: number) {
  const seconds = Math.floor(now / 1000);
  if (token && seconds < expiresAt - 60) return token;
  const expiration = seconds + 1800;
  token = await new SignJWT({})
    .setProtectedHeader({ alg: 'ES256', kid: keyId, id: `${teamId}.${serviceId}` })
    .setIssuer(teamId).setSubject(serviceId).setIssuedAt(seconds).setExpirationTime(expiration)
    .sign(key);
  expiresAt = expiration;
  return token;
}
```

查询传入地点坐标和时区，一次取回当前、逐小时和逐日预报。`weatherSchema.safeParse()` 校验 Apple 的响应。[weatherkit.ts](../../examples/mcp/local-weather/src/weatherkit.ts:104)

```ts
const startedAt = this.now();
const url = new URL(`/api/v1/weather/zh-Hans/${location.latitude}/${location.longitude}`, 'https://weatherkit.apple.com');
url.searchParams.set('dataSets', 'currentWeather,forecastHourly,forecastDaily');
url.searchParams.set('timezone', location.timezone);
url.searchParams.set('hourlyEnd', new Date(startedAt + 73 * 3_600_000).toISOString());
const parsed = weatherSchema.safeParse(await this.getJson(url.pathname + url.search, signal));
if (!parsed.success) throw new Error('WeatherKit 数据缺少所需字段或单位无效，无法可靠整理天气。');
```

`getJson()` 在 HTTP 请求头中带上 JWT，并将客户端取消与超时合并。[weatherkit.ts](../../examples/mcp/local-weather/src/weatherkit.ts:63)

```ts
response = await this.request(new URL(path, 'https://weatherkit.apple.com'), {
  headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  signal: combined, redirect: 'error',
});
```

**挑出连续时段**

从未来 72 小时的整点预报中找连续窗口。`qualifies()` 逐小时检查当地时间和天气阈值，循环再核对时间戳，最多返回五个互不重叠的时段。每个时段都带上逐小时依据。[forecast.ts](../../examples/mcp/local-weather/src/forecast.ts:92)

```ts
const windows: z.infer<typeof windowsSchema>['windows'] = [];
for (let index = 0; index <= eligible.length - criteria.durationHours && windows.length < 5; index++) {
  const slice = eligible.slice(index, index + criteria.durationHours);
  const first = slice[0]!;
  const last = slice.at(-1)!;
  // 时间戳相邻才算连续；缺失一小时不能用数组相邻冒充。
  if (!slice.every((hour, offset) => qualifies(hour) && Date.parse(hour.start) === Date.parse(first.start) + offset * hourMs)) continue;
  if (localDate(first.start, report.location.timezone) !== localDate(last.start, report.location.timezone)) continue;
  windows.push({ start: first.start, end: last.end, localStart: first.localStart, hours: slice });
  index += criteria.durationHours - 1;
}
```

</details>

<details>
<summary>故障排查</summary>

- `401/403` 时核对 WeatherKit Key、三个 ID 和系统时间。`429` 时检查调用额度。`refresh: true` 可绕过天气缓存。
- `pnpm mcp:local-weather:check` 检查认证签名、stdio、缓存、单位、时区和上游错误。真实查询和署名呈现需用实际账号与客户端验收。

</details>

下一篇 [Blender MCP](05-blender-mcp.md) · 按需阅读 [远程天气 MCP](../ai-communication/weather-mcp/README.md) 的登录与授权。
