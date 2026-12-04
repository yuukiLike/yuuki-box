# 编写 MCP 服务

从已走通的[最简 demo](docs/ai-from-scaling/00-minimal-mcp.md)和[记录服务](docs/ai-from-scaling/00-codex-mcp.md)接着学。用同一个页脚练习写资源、读请求、接客户端，最后独立写一个带参数的工具。

## 让页脚显示一句手写文字

`progress-footer.ts` 已写到服务骨架和 `renderFooter()`。临时 MCP 客户端已从完整练习读到 `custom footer`，本关以终端底部显示这句话为验收。

1. 换机后，在本仓库新建 `examples/mcp/codex-cache-statusline/src/progress-footer.ts`，复用示例包的依赖。练习环境为 Node.js 24 和 Codex CLI 0.172.0。
2. 在 `return server` 前补 `registerResource` 和 `registerTool`。用 `registerResource` 把 URI 绑到读取回调，用工具描述的 `resourceUri` 让 Codex 找到这个 URI。
3. 从仓库根目录登记服务。在 `/statusline` 打开 **Choose a status line provider**，选「进度状态栏」。底部出现 `custom footer` 后，改成一句自己的话。重启前先预测选择器和页脚各会显示什么，再用实际结果检查预测。

```sh
pnpm mcp:codex-cache-statusline:install
codex mcp add progress-footer -- "$(command -v node)" \
  "$PWD/examples/mcp/codex-cache-statusline/src/progress-footer.ts"
codex --enable tui_extensions_statusline
```

<details>
<summary>固定文字版代码</summary>

```ts
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';

const uri = 'ui://progress-footer/footer';

function renderFooter(): string {
  return 'custom footer';
}

serveStdio(() => {
  const server = new McpServer({ name: 'progress-footer', version: '0.1.0' });

  server.registerResource('footer', uri, { mimeType: 'application/json' }, () => ({
    contents: [{
      uri,
      mimeType: 'application/json',
      text: JSON.stringify(renderFooter()),
    }],
  }));

  server.registerTool('footer_entry', {
    title: '进度状态栏',
    _meta: {
      'openai/ui': {
        entrypoints: [{ type: 'statusline', resourceUri: uri }],
      },
    },
  }, () => ({ content: [] }));

  return server;
});
```

</details>

## 后续任务

- [ ] **用请求解释页脚。** 从 `tools/list` 找到标题和 `resourceUri`，再用 `resources/read` 读出文字。换一个 URI 读取一次，观察错误回包，再用原 URI 读成功。最后对照 `resources/list` 的描述与 `resources/read` 的内容，说清两处 URI 的用途。[资源地址与页脚绑定](docs/mcp-projects/codex-cache-statusline.md#资源地址与页脚绑定)
- [ ] **让页脚随对话切换。** 从读取请求的 `_meta` 取 Codex 快照，显示 `thread.id` 的末 8 位。切换两段对话检查标识变化，再用缺少快照的请求验证「等待对话快照」。[会话与请求快照](docs/mcp-projects/codex-cache-statusline.md#会话与请求快照)
- [ ] **写一个可调用的缓存命中率工具。** 用 `tools/call` 传入总输入 200、缓存命中 100，验收 `hitRate` 为 `0.5`。再传缓存命中大于总输入的值，确认工具返回错误说明。[计算工具源码](examples/mcp/codex-cache-statusline/src/cache-stats-stdio.ts)

<details>
<summary>把真实用量接到页脚（选读）</summary>

沿用当前线程 ID 读取 Hook 保存的采样，把最近一次请求的缓存命中率加到页脚。[手写一个页脚](docs/mcp-projects/codex-cache-statusline.md#手写一个页脚)

</details>
