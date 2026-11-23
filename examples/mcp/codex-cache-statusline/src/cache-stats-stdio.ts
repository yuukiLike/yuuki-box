import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';
import { readLatestModelUsage, threadIdSchema } from './latest-model-usage.js';

const footerUri = 'ui://codex-cache-statusline/footer';
const snapshotKey = 'com.openai/codex-statusline-state';
const tokenCount = z.int().nonnegative();
const optionalTokenCount = tokenCount.optional().catch(undefined);
const footerSnapshotSchema = z.object({
  config: z.object({ statusline_items: z.array(z.string()) }).optional().catch(undefined),
  thread: z.object({
    id: threadIdSchema.optional().catch(undefined),
    model: z.object({
      display_name: z.string().optional(),
      reasoning_level: z.string().optional(),
      service_tier: z.string().optional(),
      service_tier_display_name: z.string().optional(),
    }).optional().catch(undefined),
    usage: z.object({
      context: z.object({
        used_percentage: z.int().min(0).max(100).optional(),
      }).optional().catch(undefined),
      total: z.object({
        total_input_tokens: optionalTokenCount,
        cache_read_input_tokens: optionalTokenCount,
        cache_write_input_tokens: optionalTokenCount,
        output_tokens: optionalTokenCount,
      }).optional().catch(undefined),
    }).optional().catch(undefined),
    permissions: z.object({ display_name: z.string() }).optional().catch(undefined),
    agent: z.object({ state: z.string() }).optional().catch(undefined),
  }),
});
const compactTokens = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const tierLabels = new Map([
  ['normal', 'Standard'],
  ['flex', 'Flex'],
  ['fast', 'Fast'],
  ['ultrafast', 'Ultrafast'],
]);

function cacheHitRate(inputTokens: number, cachedInputTokens: number) {
  if (cachedInputTokens > inputTokens) return undefined;
  return inputTokens === 0 ? null : cachedInputTokens / inputTokens;
}

function statusText(label: string | undefined, color: 'status-mode' | 'status-model' | 'status-state' | 'status-usage') {
  return label ? { type: 'text' as const, props: { color }, children: [label] } : undefined;
}

async function renderFooter(state: unknown) {
  const snapshot = footerSnapshotSchema.safeParse(state);
  if (!snapshot.success) return statusText('CH —', 'status-usage');

  const items = snapshot.data.config?.statusline_items ?? [];
  const { id, model, usage, permissions, agent } = snapshot.data.thread;
  const {
    total_input_tokens: input,
    cache_read_input_tokens: cached,
    cache_write_input_tokens: written,
    output_tokens: output,
  } = usage?.total ?? {};
  const latest = id ? await readLatestModelUsage(id) : undefined;
  const hasCacheUsage = cached || written || latest?.cached_input_tokens || latest?.cache_write_input_tokens;
  // Codex's input_tokens already includes cache reads and writes.
  const hitRate = latest && hasCacheUsage
    ? cacheHitRate(latest.input_tokens, latest.cached_input_tokens)
    : undefined;
  const cache = statusText(typeof hitRate === 'number' ? `CH${(hitRate * 100).toFixed(1)}%` : 'CH —', 'status-usage');
  const hasInputCounts = input !== undefined && cached !== undefined;
  const usedTokens = hasInputCounts && cached <= input && output !== undefined
    ? input - cached + output
    : 0;
  const contextUsed = usage?.context?.used_percentage;
  const tierId = model?.service_tier;
  const tier = model?.service_tier_display_name || tierLabels.get(tierId ?? '');
  const showFastMode = items.includes('fast-mode');
  const modelTier = tierId !== 'normal' && !showFastMode ? tier : undefined;

  const modelWithReasoning = [model?.display_name, model?.reasoning_level, modelTier].filter(Boolean).join(' ');
  const runState = agent?.state && agent.state.charAt(0).toUpperCase() + agent.state.slice(1);
  const labels = new Map([
    ['model', statusText(model?.display_name, 'status-model')],
    ['model-with-reasoning', statusText(modelWithReasoning, 'status-model')],
    ['reasoning', statusText(model?.reasoning_level, 'status-model')],
    ['context-used', statusText(contextUsed === undefined ? undefined : `Context ${contextUsed}% used`, 'status-usage')],
    ['context-remaining', statusText(contextUsed === undefined ? undefined : `Context ${100 - contextUsed}% left`, 'status-usage')],
    ['used-tokens', statusText(usedTokens > 0 ? `${compactTokens.format(usedTokens)} used` : undefined, 'status-usage')],
    ['total-input-tokens', statusText(input === undefined ? undefined : `${compactTokens.format(input)} in`, 'status-usage')],
    ['total-output-tokens', statusText(output === undefined ? undefined : `${compactTokens.format(output)} out`, 'status-usage')],
    ['permissions', statusText(permissions?.display_name, 'status-mode')],
    ['run-state', statusText(runState, 'status-state')],
  ]);
  const selected = items.map(item => labels.get(item));
  // Codex clips the right edge of the footer when terminal space runs out.
  const children = [showFastMode ? statusText(tier, 'status-mode') : undefined, cache, ...selected].filter(Boolean);
  if (children.length === 1) return cache;

  return { type: 'row', props: { gap: 2 }, children };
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

  server.registerResource('cache-statusline', footerUri, { mimeType: 'application/json' }, async (uri, { mcpReq }) => {
    const footer = await renderFooter(mcpReq._meta?.[snapshotKey]);
    return { contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(footer) }] };
  });

  return server;
}, { onerror: (error) => console.error(error.message) });
