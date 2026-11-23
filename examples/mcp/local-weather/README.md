# WeatherKit MCP：把天气用在每天的安排里

这是本地 stdio MCP 服务，使用 Apple WeatherKit REST API。三个工具分别列出常用地点、查询当前与未来天气、按明确条件筛选连续出门时段。天气数据由 Apple 提供，筛选规则由本项目实现。

## 配置与查询

按天气章节配置 Apple 开发者凭据与地点，再查询一次真实天气。[准备 Apple 配置](../../../docs/ai-from-scaling/07-weatherkit-mcp.md#准备-apple-配置)

## 接入客户端

Pi 的命令见[天气教程](../../../docs/ai-from-scaling/07-weatherkit-mcp.md#接入-pi)。

需要单独编译时，运行 `pnpm mcp:local-weather:build`。用 `command -v node` 确认 Node 的绝对路径。

Codex 的 `config.toml` 可以新增以下表；替换所有路径，保留已有配置：

```toml
[mcp_servers.weatherkit]
command = "/absolute/path/to/node"
args = ["--env-file=/ABSOLUTE/PATH/yuuki-box/examples/mcp/local-weather/.env", "/ABSOLUTE/PATH/yuuki-box/examples/mcp/local-weather/dist/src/stdio.js"]
```

也可以用 CLI 注册：

```bash
codex mcp add weatherkit -- /absolute/path/to/node \
  --env-file=/ABSOLUTE/PATH/yuuki-box/examples/mcp/local-weather/.env \
  /ABSOLUTE/PATH/yuuki-box/examples/mcp/local-weather/dist/src/stdio.js
```

依据：[OpenAI 官方 MCP 配置](https://developers.openai.com/codex/mcp)。本示例不会自行修改你的客户端配置。

Claude Desktop 的 `mcpServers` 配置对应如下：

```json
{
  "mcpServers": {
    "weatherkit": {
      "command": "/absolute/path/to/node",
      "args": [
        "--env-file=/ABSOLUTE/PATH/yuuki-box/examples/mcp/local-weather/.env",
        "/ABSOLUTE/PATH/yuuki-box/examples/mcp/local-weather/dist/src/stdio.js"
      ]
    }
  }
}
```

把 `weatherkit` 合并到已有 `mcpServers`，按客户端要求重新载入。直接启动 Node，避免包管理器的启动日志混入 stdio 协议。Claude Desktop 配置方式参考 [MCP 官方教程](https://modelcontextprotocol.io/docs/develop/build-server)。

## 工具和实际边界

| 工具 | 输入与行为 |
| --- | --- |
| `list_locations` | 无参数；列出最多 20 个配置地点，不请求 Apple |
| `get_weather` | `location` 必填；`hours` 默认 24，范围 1–72；`days` 默认 3，范围 1–10；`refresh` 默认 false |
| `find_outdoor_windows` | `location` 必填；可选当地 `date`、持续小时数、时间段、降雨/风速/体感温度/UV 阈值；默认只选白天；最多返回 5 个最早且不重叠的连续时段 |

本项目的默认筛选条件为降雨概率 ≤30%、风速 ≤20 km/h、体感 5–32°C、UV ≤5、当地 07:00–22:00、持续 1 小时。可在调用中调整。

每个地点的成功天气结果缓存在内存，最长 5 分钟，且不晚于 Apple 任一数据集的失效时间。两个天气工具共用缓存；每个服务进程独立计数、重启即清空。第一次查询还会读取署名资源；客户端的连续调用不等于每次都请求 Apple。`refresh: true` 绕过天气缓存。失败不自动重试，也不返回失效缓存。

只请求当前、逐小时、逐日三个数据集。没有城市名搜索、分钟级降水、天气预警、空气质量或后台定时通知。`find_outdoor_windows` 返回的是数值筛选结果，缺失小时不拼接，未知 daylight 不当成白天；没有匹配时返回空列表，日期没有预报覆盖时返回错误。

`source.attribution` 包含官方标识资源与法律来源链接，客户端展示天气时应保留并按 Apple 要求呈现。工具返回署名字段不等于客户端已经正确显示；课程提供了最终展示验收步骤。

## 代码入口

- [server.ts](src/server.ts)：三个工具的注册与 MCP 错误边界。
- [config.ts](src/config.ts)：地点配置、私钥读取与 JWT 签名。
- [weatherkit.ts](src/weatherkit.ts)：HTTP、外部数据校验、取消/超时、署名与缓存。
- [forecast.ts](src/forecast.ts)：单位、时区、天气输出和连续时段筛选。
- [stdio.ts](src/stdio.ts)：真实客户端入口；[live.ts](src/live.ts)：通过 stdio 做手动接入检查。

`pnpm mcp:local-weather:check` 覆盖类型检查、签名、stdio 和天气数据处理。真实查询与署名呈现需用实际账号和客户端验收。
