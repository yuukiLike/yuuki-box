# 用 MCP 审查 PR

<div class="heading-alias" id="一次审查里的三种能力" aria-hidden="true"></div>

## 哪笔订单多收了运费

订单满 100 元免运费。PR #42 写成了 `amount > 100`，测 99 元和 101 元都能通过。改成 `amount >= 100` 后，只有**正好 100 元**那笔的运费从 8 元降到 0 元。

这次审查用到了 MCP（Model Context Protocol，模型上下文协议）的三种能力。

- **Prompt 给出任务。** 审查目标传给 `review_pr`，返回的 `messages` 包含指令和 `resource_link`。换成「设计回归测试」，指令变了，地址仍是 `review://pulls/42`。
- **Resource 提供材料。** 应用把这个地址填入 `resources/read` 的 `params.uri`，才从 `contents[0].text` 读到需求和源码。
- **Tool 执行检查。** 每笔订单调用一次 `check_shipping`。100 元那笔返回 `expected: 0`、`actual: 8`、`passed: false`。工具执行成功，运费测试未通过。

模型建议测试哪些金额。宿主应用（Host）核对权限后，通过客户端（Client）调用服务（Server），再把结果交给模型。

![应用取得审查指令和链接，读取 PR，再按权限调用工具检查三笔订单。](../../site/public/diagrams/mcp-projects/pr-review.svg)

本页对照两版函数。[LabX 的 PR 实验](https://mcp.yuuki.page/#review)使用原代码。点步骤旁的方法名查看报文，切到「服务端源码」对照 `registerPrompt`、`registerResource` 和 `registerTool` 各自的回调。
