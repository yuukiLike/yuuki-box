---
prev: false
next: false
---

# 工具调用简史

## 谁来检查运费

订单满 100 元免运费。模型提出「测一下 100 元」，实际运费从哪里来？

<ol class="process-flow">
  <li><b>模型</b>提出 check_shipping</li>
  <li><b>Harness</b>检查权限与金额</li>
  <li><b>MCP 客户端</b>发送 tools/call</li>
  <li><b>服务</b>执行运费函数</li>
</ol>

按规则，运费应为 0 元。服务运行待审代码，实际收了 8 元。模型拿到结果，才能指出具体差额，提出修复并用同一笔订单复测。

## 从一次调用到一项任务

- **2023 · 函数调用**　模型可以给出 `check_shipping({ amount: 100 })`，应用负责校验和执行。
- **2024 · MCP**　服务可以公布工具名和参数规则，多个应用按同一协议使用它。
- **2025 · Agent Skills**　把「检查门槛前、门槛上、门槛后三笔订单」写进可复用的审查步骤。

[函数调用](https://openai.com/index/function-calling-and-other-api-updates/) · [MCP](https://www.anthropic.com/news/model-context-protocol) · [Agent Skills](https://claude.com/resources/articles/skills)
