import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';

const footerUri = 'ui://codex-cache-statusline/footer';
const snapshotKey = 'com.openai/codex-statusline-state';
const tokenCount = z.int().nonnegative();
const footerSnapshotSchema = z.object({
  thread: z.object({
    usage: z.object({
      total: z.object({
        total_input_tokens: tokenCount,
        cache_read_input_tokens: tokenCount,
      }),
    }),
  }),
});

function cacheHitRate(inputTokens: number, cachedInputTokens: number) {
  if (cachedInputTokens > inputTokens) return undefined;
  return inputTokens === 0 ? null : cachedInputTokens / inputTokens;
}

serveStdio(() => {
  const server = new McpServer({ name: 'codex-cache-statusline', version: '0.1.0' });

  server.registerTool('get_cache_stats', {
    title: '输入缓存命中率',
    description: '计算缓存命中的输入 token 占总输入 token 的比例。',
    inputSchema: z.object({ inputTokens: tokenCount, cachedInputTokens: tokenCount }),
    outputSchema: z.object({
      hitRate: z.number().min(0).max(1).nullable(),
    }),
    annotations: { readOnlyHint: true, openWorldHint: false },
    _meta: { 'openai/ui': { entrypoints: [{ type: 'statusline', resourceUri: footerUri }] } },
  }, ({ inputTokens, cachedInputTokens }) => {
    const hitRate = cacheHitRate(inputTokens, cachedInputTokens);
    if (hitRate === undefined) {
      return {
        isError: true,
        content: [{ type: 'text', text: '缓存 token 数不能大于总输入 token 数。' }],
      };
    }

    const result = { hitRate };
    return {
      content: [{ type: 'text', text: JSON.stringify(result) }],
      structuredContent: result,
    };
  });

  server.registerResource('cache-statusline', footerUri, { mimeType: 'application/json' }, (uri, { mcpReq }) => {
    const snapshot = footerSnapshotSchema.safeParse(mcpReq._meta?.[snapshotKey]);
    const usage = snapshot.success ? snapshot.data.thread.usage.total : undefined;
    const hitRate = usage && cacheHitRate(usage.total_input_tokens, usage.cache_read_input_tokens);
    const label = typeof hitRate === 'number' ? `Cache ${(hitRate * 100).toFixed(1)}%` : 'Cache —';
    return { contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(label) }] };
  });

  return server;
}, { onerror: (error) => console.error(error.message) });
