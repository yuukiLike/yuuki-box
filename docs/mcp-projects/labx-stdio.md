# 用 LabX 追踪一次页脚读取

<div class="heading-alias" id="同一服务的两条路径" aria-hidden="true"></div>

## 页脚已经显示，工具调用了几次

上一章，Codex 显示了 `CH75.0%`。如果保留页脚地址，只把工具回调改成返回空数组，页脚还能显示吗？

用 `mcp-box` 里的 `progress-footer` 做个对照。它省去了采样和计算，工具回调只返回空数组，页脚固定显示 **custom footer**。

在 LabX 的一条新连接里，点一次「读取页脚」就停下。忽略连接协商，按时间从早到晚看，只有两对消息。

- `id 0`　`tools/list` 返回了 `footer_entry` 的描述和页脚地址。
- `id 1`　`resources/read` 返回了 `"custom footer"`。

**工具调用了零次。** 记录里没有 `tools/call`。那服务端执行的是哪一个回调？

## 为什么启动命令里有两个 node

在 [mcp-box](https://github.com/yuukiLike/mcp-box) 根目录运行。使用 Node.js 24 和 pnpm 12.4.2，首次运行先用 `pnpm install --frozen-lockfile` 安装依赖。核对三组报文约需 6 分钟，无需配置 Codex 或调用模型。

```sh wrap
node packages/mcp-labx/server/index.js \
  --stdio node packages/codex-progress-statusline/src/stdio.ts
```

**按下回车时，终端只启动第一个 `node`。** 它运行宿主应用（Host）LabX。上一章用 `codex mcp add` 把服务启动命令交给 Codex，这次用 `--stdio` 把命令交给 LabX。

**打开[本机能力目录](http://127.0.0.1:4262/?source=stdio#tools)，连接「标准流」。** LabX 创建 SDK 客户端（Client），这时才按保存的命令启动第二个 `node`。子进程运行页脚服务（Server）。目录里应有 `footer_entry`。若看到 `echo`，在「连接设置」切回「标准流」。

**三个角色，两个 Node.js 进程。** 网页通过 HTTP 把操作交给 LabX 后端。后端的 Client 把请求写进子进程的标准输入（stdin），再从它的标准输出（stdout）读回响应。这一段就是 stdio。

```mermaid experiment
sequenceDiagram
    participant H as Host · LabX
    participant C as Client · SDK
    participant S as Server · progress-footer
    H->>C: 连接标准流
    C->>S: server/discover
    S-->>C: 支持的版本、能力和服务信息
    C-->>H: 连接就绪
    H->>C: 加载工具目录
    C->>S: tools/list
    S-->>C: footer_entry 的描述和 _meta
    C-->>H: 工具目录
    H->>H: 从 statusline 入口选出 resourceUri
    H->>C: 点击读取页脚
    C->>S: resources/read · 按 URI 读取
    S->>S: 执行资源回调 renderFooter()
    S-->>C: contents
    C-->>H: custom footer
    Note over H,S: 页脚已显示，工具调用 0 次
    opt 单独调用工具做对照
        H->>C: 选择 footer_entry
        C->>S: tools/call · 按名称调用
        S->>S: 执行工具回调
        S-->>C: content 数组为空
        C-->>H: 显示工具结果
    end
```

## 在 LabX 核对三组报文

### 只看目录，能拿到回调吗

打开「消息记录」。本次自动协商先发 `server/discover`，返回的 `capabilities.tools` 说明服务支持工具。那具体有哪些工具？接着找 `tools/list`，按相同的 `id` 配对请求和响应。编号由客户端分配，重连后以实际记录为准。

在响应的 `result.tools[0]` 里找三个字段。

- `name` 是 `footer_entry`，调用时用这个名字。
- `inputSchema` 描述参数，本例传空对象 `{}`。
- `_meta["openai/ui"].entrypoints` 里有一个 `statusline` 入口，给出了 `resourceUri`。

为什么能读到 `_meta`，却找不到回调？看 `packages/codex-progress-statusline/src/server.ts` 中的两次注册。这里省去了标题等字段。

```ts wrap
const uri = 'ui://progress-footer/footer';
const entry = { type: 'statusline', resourceUri: uri };

server.registerTool('footer_entry', {
  _meta: { 'openai/ui': { entrypoints: [entry] } },
}, () => ({ content: [] }));

server.registerResource('footer', uri, {
  mimeType: 'application/json',
}, () => ({
  contents: [{
    uri,
    mimeType: 'application/json',
    text: JSON.stringify(renderFooter()),
  }],
}));
```

`registerTool` 的第二个参数是描述，第三个参数是函数。JSON-RPC 能传递描述和执行结果，JSON 里没有 JavaScript 函数这种值。SDK 把描述编入目录，函数留在服务进程里，等收到调用请求再执行。

为什么要把发现和执行分开？假设目录里还有个 `send_email`。如果列出工具就执行回调，每次打开工作台都可能发出一封邮件。

### 哪一步真正生成页脚

在「调试工作台」点「读取页脚」。核对上一次响应里的地址去了哪里。

```text wrap
tools/list 响应
  result.tools[0]._meta["openai/ui"]
    .entrypoints[0].resourceUri
  → ui://progress-footer/footer

resources/read 请求
  params.uri
  → ui://progress-footer/footer
```

顺着这个地址读三处代码。

1. **Host 选地址。** LabX 的 `footerUri(tools)` 找到类型为 `statusline` 的入口。按钮触发 `readFooter()`，把地址填进 `params.uri`。
2. **Client 发请求。** LabX 后端调用 `client.request({ method, params }, …)`。这一条的 `method` 是 `resources/read`。
3. **Server 按地址找资源。** 到这里才执行 `registerResource` 登记的回调，调用 `renderFooter()`。返回的 `contents[0].text` 是 JSON 文本，解析一次得到字符串 `custom footer`。

第一章读 PR 也用 `resources/read`。那次的地址来自提示词结果里的 `resource_link`，这次来自工具描述里的 `_meta`。两次都跳过了 `resources/list`，因为 Host 已经知道要读哪个地址。

### 单独调用工具会怎样

回到「能力目录」，在 `footer_entry` 下点「填入请求」。先看参数 `{"name":"footer_entry","arguments":{}}`。这次给的是工具名。点发送，记录里才多出一对 `tools/call` 消息，服务按名字找到工具回调，返回 `content: []`。

留意最后一个字母。资源读取返回 `contents`，工具调用返回 `content`。本例的空数组是预期结果。排查失败时，先看 JSON-RPC 的 `error`，再看工具的 `result.isError`。

**只把 `renderFooter()` 的返回值改成 `hello`，重启后哪条响应会变？** 再读资源，文字变为 `hello`。工具目录里的地址不变，单独调用工具依然得到空数组。

## 服务启动后为何没有输出

另开一个终端，在同一仓库根目录只启动第二个进程。

```sh wrap
node packages/codex-progress-statusline/src/stdio.ts
```

和在线判题程序一样，服务在等一行输入。本例已知协议版本，可以直接请求工具目录。把下面这一行粘贴进去，按回车。

```json wrap
{"jsonrpc":"2.0","id":7,"method":"tools/list","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientInfo":{"name":"manual","version":"1.0"},"io.modelcontextprotocol/clientCapabilities":{}}}}
```

看到 `"id":7` 和 `footer_entry` 后，只把 `"id":7` 改成 `"id":8` 再发一次。编号跟着变，目录不变。按 Ctrl+C 结束。

这次没有创建 SDK 客户端。选择「列出工具」相当于 Host 做决定，手写请求、按回车、核对编号则是在做 Client 的工作。**回车也有用。** stdio 用换行分隔消息，服务端日志要写到标准错误，避免混入响应。

**回到 LabX，为什么在 `server/client/connection.js` 里搜不到 `listTools()`？** SDK 提供了这个便捷方法。LabX 要支持多种请求，统一用 `client.request()`。顺着 `refreshCatalog('tools')` 往下看，`kind + '/list'` 拼出来的就是刚才手写的 `tools/list`。

## 换一个 Host 会怎样

`src/server.ts` 中的 `createFooterServer` 负责注册能力。`src/stdio.ts` 只把这个函数交给 `serveStdio`。给同一个函数换上 HTTP 入口，就可以让两个应用连到同一个地址。

在同一本机 HTTP 端点上，LabX 和 `yuuki-ai` 都列出了 `footer_entry`。为什么只有 LabX 出现「读取页脚」？

LabX 保留了工具的 `_meta`，能选出页脚地址。本次测试的 `yuuki-ai` 只把名称、描述、参数和来源交给工具调用流程，这些字段里没有页脚地址。两个 Host 各自建立连接，LabX 的消息记录也只覆盖自己的连接。

**再看第二章。** `progress-footer` 只需地址就能返回固定文字。对 `cache-stats` 只传地址，却会得到 `CH —`。这时要看两处方向相反的 `_meta`。

- `tools/list` 的**响应**里，服务告诉 Codex 去哪里读页脚。
- `resources/read` 的**请求**里，Codex 把对话快照发给服务。服务按 `thread.id` 找到采样，才能算出这次的 `CH75.0%`。
