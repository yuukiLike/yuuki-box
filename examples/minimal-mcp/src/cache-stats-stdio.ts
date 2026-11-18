import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';

serveStdio(() => {
  const server = new McpServer({ name: 'codex-cache-statusline', version: '0.1.0' });

  server.registerTool('get_cache_stats', {
    description: '计算缓存命中的输入 token 占总输入 token 的比例。',
    inputSchema: z.object({
      inputTokens: z.int().nonnegative(),
      cachedInputTokens: z.int().nonnegative(),
    }),
    outputSchema: z.object({
      hitRate: z.number().min(0).max(1).nullable(),
    }),
    annotations: { readOnlyHint: true, openWorldHint: false },
  }, ({ inputTokens, cachedInputTokens }) => {
    if (cachedInputTokens > inputTokens) {
      return {
        isError: true,
        content: [{ type: 'text', text: '缓存 token 数不能大于总输入 token 数。' }],
      };
    }

    const result = { hitRate: inputTokens === 0 ? null : cachedInputTokens / inputTokens };
    return {
      content: [{ type: 'text', text: JSON.stringify(result) }],
      structuredContent: result,
    };
  });

  return server;
}, { onerror: (error) => console.error(error.message) });
