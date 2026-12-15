export const footerUri = 'ui://codex-cache-statusline/footer';
export const snapshotKey = 'com.openai/codex-statusline-state';

// 总输入已包含从缓存读取和写入的 token。
function cacheHitRate(input: number, cached: number) {
  if (cached > input) return undefined;
  return input === 0 ? null : cached / input;
}

export function getCacheStats({ inputTokens, cachedInputTokens }: { inputTokens: number; cachedInputTokens: number }) {
  const hitRate = cacheHitRate(inputTokens, cachedInputTokens);
  if (hitRate === undefined) {
    return {
      isError: true as const,
      content: [{ type: 'text' as const, text: '缓存 token 数不能大于总输入 token 数。' }],
    };
  }
  const result = { hitRate };
  return {
    content: [{ type: 'text' as const, text: JSON.stringify(result) }],
    structuredContent: result,
  };
}

type Sample = { input_tokens: number; cached_input_tokens: number; cache_write_input_tokens: number };

export function cacheLabel(latest: Sample | undefined, cached?: number, written?: number) {
  // 累计量只用于判断线程是否有缓存记录，百分比始终取最近一次采样。
  if (!latest || !(cached || written || latest.cached_input_tokens || latest.cache_write_input_tokens)) return 'CH —';
  const rate = cacheHitRate(latest.input_tokens, latest.cached_input_tokens);
  return typeof rate === 'number' ? `CH${(rate * 100).toFixed(1)}%` : 'CH —';
}
