---
next:
  link: /ai-communication/weather-mcp/
  label: 远程天气与授权
---

# 用 MCP 的三种能力审查 PR

## 一次审查里的三种能力

订单满 100 元免运费。`amount > 100` 漏掉了正好 100 元的订单。换成 `>=` 后，只有这一单的运费从 8 元变为 0 元。

[![选择审查目标后取得提示词和链接。应用按 URI 读取代码，经批准再运行三次运费检查。](../../site/public/diagrams/mcp-projects/pr-review.svg)](../../site/public/diagrams/mcp-projects/pr-review.svg)

`resource_link` 只提供地址。收起「读取 PR #42」，切换审查目标，观察指令变化和始终相同的 `review://pulls/42`。展开后才能看到代码。

<details>
<summary>在 LabX 查看实际收发的消息</summary>

本站用两版函数对照修改效果。[LabX 的 PR 审查](https://mcp.yuuki.page/#review)可以查看原版服务的报文和注册代码。依次取提示词、读取 PR、测试三个金额，点击方法名查看对应请求。

[Prompt](https://modelcontextprotocol.io/specification/2026-07-28/server/prompts) · [Resource](https://modelcontextprotocol.io/specification/2026-07-28/server/resources) · [Tool](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)

</details>
