# 应用通信

## 入门实验

从[读一条笔记](01-rpc.md)开始。客户端发出请求，另一个进程返回结果。

<ol class="process-flow">
  <li><b>发送</b>指定操作和参数</li>
  <li><b>执行</b>服务读取笔记</li>
  <li><b>接收</b>按请求 ID 配对</li>
</ol>

- [JSON-RPC](02-json-rpc.md) · 让后发的请求先返回
- [SSE](03-sse.md) · 把分段到达的字节拼成事件
- [MCP](04-mcp.md) · 对照计算缓存命中率和读取页脚
- [超时与取消](05-failure.md) · 核对停止等待后的执行次数

<details>
<summary>本地验证与延伸</summary>

需 Node.js ≥22.22，在仓库根目录运行。笔记和事件流实验只用标准库。调试真实 MCP 报文需要另外安装对应服务。

```sh
node --test docs/ai-communication/labs/verify.test.mjs
node --experimental-eventsource --test docs/ai-communication/labs/sse-http.test.mjs
```

[HTTP 断流与续接](03-sse-http.md) · [Yuuki 运行时](06-yuuki.md) · [远程天气授权](weather-mcp/README.md)

</details>
