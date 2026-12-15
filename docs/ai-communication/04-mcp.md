# MCP 工具调用与资源读取

## 同一服务的两条路径

在 LabX 里，调用 `footer_entry` 得到空数组，点「读取页脚」却能看到 **custom footer**。两次请求都发给同一个服务 `progress-footer`。

先看 `tools/list` 的响应。服务把工具名、参数规则和 `_meta` 发给客户端，**回调函数留在服务端**。LabX 在 `_meta["openai/ui"].entrypoints` 中找到类型为 `statusline` 的入口。

- **按地址读取**　LabX 把 `resourceUri` 填入 `resources/read` 的 `params.uri`。服务执行 `renderFooter()`。客户端对 `result.contents[0].text` 做一次 JSON 解析，就得到 `custom footer`。
- **按名称调用**　LabX 把 `footer_entry` 填入 `tools/call` 的 `params.name`，参数为 `{}`。这个工具的回调只返回 `content: []`。

只想显示页脚，拿到地址就可以直接读取。空数组也是这次调用的正常结果。排查失败时，先看 JSON-RPC 响应有没有 `error`，再看工具是否报告 `result.isError: true`。

## 为什么启动命令里有两个 node

在 [mcp-box](https://github.com/yuukiLike/mcp-box) 根目录运行，使用 Node.js 24 和 pnpm 12.4.2。首次运行先用 `pnpm install --frozen-lockfile` 安装依赖。

```sh wrap
node packages/mcp-labx/server/index.js \
  --stdio node packages/codex-progress-statusline/src/stdio.ts
```

1. **Host**　终端启动第一个 `node`，运行 LabX。`--stdio` 后面是交给 LabX 的服务启动命令。
2. **Client**　打开[本机 LabX 能力目录](http://127.0.0.1:4262/?source=stdio#tools)。连接「标准流」时，LabX 内部的 SDK 客户端才启动第二个 `node`。
3. **Server**　子进程的 `stdio.ts` 调用 `serveStdio(createFooterServer)`。`server.ts` 负责注册能力。单独运行 `stdio.ts` 时，终端空白通常表示进程正在等待输入。

服务从标准输入读请求，把响应写到标准输出，每行一条 JSON-RPC 消息。日志另写到标准错误。

## 在 LabX 核对三组报文

1. 看「消息记录」。本例自动协商先发 `server/discover`，再发 `tools/list`。按 `id` 配对请求和响应，找到 `footer_entry` 的描述。
2. 在「调试工作台」点「读取页脚」。核对请求中的地址与工具描述里的 `ui://progress-footer/footer` 相同。
3. 回到「能力目录」，在 `footer_entry` 下点「填入请求」，再发送。对照这次的 `content` 和上次的 `contents`。

## 换一个 Host 会怎样

复用 `createFooterServer`，另开一个本机 HTTP 端点。LabX 和 `yuuki-ai` 都能列出 `footer_entry`。LabX 保留 `_meta` 并提供「读取页脚」。本次测试的 `yuuki-ai` 只把名称、描述、参数和来源交给工具调用流程，无法从中取得页脚地址。

LabX 只记录自己这条连接的消息。换成缓存服务，工具描述里的 `_meta` 由服务提供页脚地址，读取请求里的 `_meta` 由 Codex 提供对话快照。用 LabX 单独读取，缺少快照时会看到 `CH —`。
