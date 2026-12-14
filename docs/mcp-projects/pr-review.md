---
next:
  link: /ai-communication/weather-mcp/
  label: 远程天气 MCP 与授权
---

# 用 MCP 的三种能力审查 PR

电商团队收到 PR #42。需求写着「满 100 元免运费，其余收 8 元」。99 元和 101 元的测试都通过了，能合并吗？

## 一次审查里的三种能力

还差正好 100 元这一单。原代码用 `amount > 100`，把 100 元也算进了收费区间。改成 `amount >= 100` 后，用同一组订单复测。

[![用户选择审查目标，Host 通过 Client 获取提示词，按链接读取 PR，把指令和代码交给模型。模型建议验证，Host 允许调用后取得测试结果，模型给出审查意见。](../../site/public/diagrams/mcp-projects/pr-review.svg)](../../site/public/diagrams/mcp-projects/pr-review.svg "放大查看 PR 审查时序")

图中的 Host 是承载对话的应用。它通过 MCP Client 向服务端发请求，决定把哪些结果放进模型上下文。这里由用户选目标，应用读取材料，模型建议验证边界。这是一次审查的安排，MCP 并未规定三者的调用顺序。

- [`registerPrompt`](https://modelcontextprotocol.io/specification/2026-07-28/server/prompts) 把审查模板登记为 `review_pr`。指定目标后，从 `messages` 取得指令和链接。<br>
  `prompts/list` → `prompts/get`
- [`registerResource`](https://modelcontextprotocol.io/specification/2026-07-28/server/resources) 把 PR 登记为 `pr_42`。按 URI 读取，从 `contents` 取得需求和源码。<br>
  `resources/list` → `resources/read`
- [`registerTool`](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) 登记 `check_shipping`。每次传入一个订单金额，从 `structuredContent` 取得实测值和判断。<br>
  `tools/list` → `tools/call`

**拿到链接时，Host 已经读过代码了吗？** 换成「设计回归测试」，指令变了，`resource_link` 仍然指向 `review://pulls/42`。如果此时停下，只能看到任务和地址。示例中的 Host 再发一次 `resources/read`，才拿到代码。

<details>
<summary>三者都能返回文字，为什么不全部做成工具？</summary>

用工具也能返回模板和源码。代价是每个 Host 都要另行约定哪些工具可以加入提示词菜单、怎样按地址打开一份材料。分开注册后，Host 能直接识别带参数的对话模板、可按 URI 读取的内容和可调用的操作。

同一份 PR 可以用于逻辑审查与回归测试，切换任务只需换提示词。团队也能在不同 PR 中复用运费测试。实际接入时，用同一个提交 ID 锁定读取和测试的代码版本。

[了解 Host、Client 与 Server 的关系](https://modelcontextprotocol.io/docs/learn/architecture)
</details>

## 对照真实报文

网页展示构建时运行示例回调得到的结果。要看实际收发的 JSON-RPC 消息，在仓库根目录运行下面的示例。Client 与 Server 通过 SDK 的内存传输通信，由脚本模拟审查决策，无需模型或 GitHub 账号。

```sh wrap
pnpm mcp:minimal:install
node examples/mcp/minimal/pr-review/demo.mjs
node examples/mcp/minimal/pr-review/demo.mjs --fixed
```

观察两次 `prompts/get` 和随后的一次 `resources/read`，再按 `id` 配对三次 `tools/call` 和各自的响应。加上 `--fixed` 只切换待测函数，预期值保持不变。

金额与运费的单位均为元。

| 订单 | 预期 | 原代码 | 修复后 |
| ---: | ---: | ---: | ---: |
| 99 | 8 | 8 | 8 |
| **100** | **0** | **8** | **0** |
| 101 | 0 | 0 | 0 |

[查看注册、请求和传输记录](../../examples/mcp/minimal/pr-review/demo.mjs) · [查看三个回调和运费函数](../../examples/mcp/minimal/pr-review/handlers.mjs)

## 从状态栏反推调用顺序

LabX 作为 Host，单独连接 `progress-footer`。这条连接使用 `server/discover` 发现服务，前面的内存示例则使用 `initialize` 握手。图中只列出发现并读取页脚的关键消息。

[![LabX 发现服务并列出工具，从 footer_entry 的元数据中取出页脚 URI，读取资源并解析出 custom footer。](../../site/public/diagrams/mcp-projects/progress-footer.svg)](../../site/public/diagrams/mcp-projects/progress-footer.svg "放大查看页脚发现与读取")

在 `tools/list` 的结果里找到 `footer_entry`。按页脚扩展的约定，在 `_meta["openai/ui"].entrypoints` 中选出 `type` 为 `statusline` 的项，取出它的 `resourceUri`。

工具列表会传输描述和元数据，回调函数留在服务端。LabX 用这个地址发出 `resources/read`，服务端执行资源读取回调。这次读取没有发出 `tools/call`。

**两条路径都先拿到地址，再由 Host 决定是否读取。** PR 的地址来自提示词消息，页脚的地址来自工具描述。[对照缓存状态栏的资源绑定](codex-cache-statusline.md#资源地址与页脚绑定)

<details>
<summary>能从另一个 MCP 服务看到 Host 的全部消息吗？</summary>

LabX 能记录自己这条连接上的请求与响应。单独连上同一个服务，也看不到 Codex 另一条连接上的消息。

在 `yuuki-ai` 工作台的工具调用流程中，Host 使用 `listTools()` 和 `callTool()`。要复现 PR 流程，应用还要接入 `getPrompt()` 和 `readResource()`。要检查真实报文，在该 Host 的 Client 传输层记录收发方向、方法与请求 ID。调试业务数据时先脱敏，避免记录凭据和无关对话。
</details>
