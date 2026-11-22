import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const footerUri = 'ui://codex-cache-statusline/footer';
const snapshotKey = 'com.openai/codex-statusline-state';

async function withCacheClient(run: (client: Client) => Promise<void>) {
  const client = new Client({ name: 'cache-statusline-test', version: '1.0.0' });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL('../src/cache-stats-stdio.js', import.meta.url))],
  });
  try {
    await client.connect(transport);
    await run(client);
  } finally {
    await client.close();
  }
}

function snapshot(input: unknown, cached: unknown) {
  const total = {
    total_input_tokens: input,
    cache_read_input_tokens: cached,
    cache_write_input_tokens: 30,
    output_tokens: 20,
  };
  return { thread: { usage: { total } } };
}

test('状态栏可被发现；按请求携带的会话累计用量生成文本', async () => {
  await withCacheClient(async (client) => {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map(tool => tool.name), ['get_cache_stats']);
    assert.deepEqual(tools[0]?._meta?.['openai/ui'], {
      entrypoints: [{ type: 'statusline', resourceUri: footerUri }],
    });
    const { resources } = await client.listResources();
    assert.deepEqual(resources.map(({ uri }) => uri), [footerUri]);

    for (const [state, label] of [
      [snapshot(1000, 950), 'Cache 95.0%'],
      [snapshot(100, 0), 'Cache 0.0%'],
      [undefined, 'Cache —'],
      [{ thread: { usage: { context: {} } } }, 'Cache —'],
      [snapshot(0, 0), 'Cache —'],
      [snapshot(100, undefined), 'Cache —'],
      [snapshot(100, 101), 'Cache —'],
      [snapshot(100, -1), 'Cache —'],
    ] as const) {
      const result = await client.readResource({
        uri: footerUri,
        ...(state === undefined ? {} : { _meta: { [snapshotKey]: state } }),
      });
      assert.deepEqual(result.contents, [{
        uri: footerUri,
        mimeType: 'application/json',
        text: JSON.stringify(label),
      }]);
    }
  });
});

test('保留手动查询接口及其异常行为', async () => {
  await withCacheClient(async (client) => {
    const query = (inputTokens: number, cachedInputTokens: number) => client.callTool({
      name: 'get_cache_stats',
      arguments: { inputTokens, cachedInputTokens },
    });
    assert.deepEqual((await query(1000, 950)).structuredContent, { hitRate: 0.95 });
    assert.deepEqual((await query(0, 0)).structuredContent, { hitRate: null });
    const result = await query(10, 11);
    assert.equal(result.isError, true);
    assert.deepEqual(result.content, [{ type: 'text', text: '缓存 token 数不能大于总输入 token 数。' }]);
  });
});
