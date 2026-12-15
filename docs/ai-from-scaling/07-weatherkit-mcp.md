# 用本地天气服务筛选出门时段

## 准备 Apple 配置

需 Node.js ≥22.22、pnpm 11.14、Apple 开发者会员和网络。在 Apple Developer 注册 Services ID，创建启用 WeatherKit 的 Key，下载一次 `.p8`，保存在本机私人目录。[Apple 配置说明](https://developer.apple.com/help/account/capabilities/create-a-services-identifier-and-private-key-for-weatherkit/)

在 `examples/mcp/local-weather` 创建配置文件。

```sh
cp -n .env.example .env
cp -n locations.example.json locations.json
```

- `.env` 填 `APPLE_TEAM_ID`、`APPLE_KEY_ID`、`APPLE_SERVICE_ID`。`APPLE_PRIVATE_KEY_PATH` 和 `WEATHERKIT_LOCATIONS_FILE` 分别填私钥与地点文件的绝对路径，含空格时加双引号。`.p8` 和 `.env` 权限设为 `600`。
- `locations.json` 使用唯一地点名、WGS84 经纬度和 IANA 时区，例如 `Asia/Shanghai`。

## 查询真实天气

回到仓库根目录，把上海换成已配置的地点。

```sh
pnpm mcp:local-weather:install
pnpm mcp:local-weather:live 上海
```

核对 `source.mode=live` 和 `source.provider=Apple Weather`。`current.asOf` 是天气数据时间，`source.fetchedAt` 是本次获取时间。

## 筛选连续两小时

[连接 Codex 或 Claude Desktop](../../examples/mcp/local-weather/README.md#接入客户端)后发送以下请求。

```text wrap
查询上海未来三天 09:00–18:00 可连续散步两小时的时段。
每小时降雨概率不超过 20%，风速不超过 15 km/h。
给出逐小时依据和 Apple Weather 来源。没有匹配时直接说明。
```

以下为筛选示意，假定其他条件均满足。10 点这一小时降雨概率超限，只有 **11:00–13:00** 连续达标。

<figure class="hour-strip" aria-label="按小时对照降雨概率">
  <div><b>09 时</b>10%</div>
  <div class="over"><b>10 时</b>40%</div>
  <div class="match"><b>11 时</b>20%</div>
  <div class="match"><b>12 时</b>15%</div>
  <span>单小时</span><span>超限</span><span>连续两小时</span>
</figure>

按当地时区核对每个整点，缺失一小时也会中断。工具未检查预警或空气质量。展示结果须保留 Apple Weather 标识和来源法律链接，并在支持图片的客户端核对。[署名要求](https://developer.apple.com/weatherkit/#apple-weather-and-third-party-attribution)

<details id="接入-pi">
<summary>接入 Pi</summary>

在仓库根目录运行。

```sh
pi mcp add weatherkit -- "$(command -v node)" \
  "--env-file=$PWD/examples/mcp/local-weather/.env" \
  "$PWD/examples/mcp/local-weather/dist/src/stdio.js"
```

用 `/reload` 重载，再用 `/mcp` 确认连接。

</details>

<details>
<summary>查询失败与源码</summary>

`401/403` 核对 Key、三个 ID 和系统时间。`429` 检查额度。`refresh: true` 可绕过缓存。`pnpm mcp:local-weather:check` 运行本地检查，真实查询需实际账号。

[签名](../../examples/mcp/local-weather/src/config.ts) → [查询](../../examples/mcp/local-weather/src/weatherkit.ts) → [筛选时段](../../examples/mcp/local-weather/src/forecast.ts) · [工具入口](../../examples/mcp/local-weather/src/server.ts)

</details>
