import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const footerUri = 'ui://codex-cache-statusline/footer';
const snapshotKey = 'com.openai/codex-statusline-state';
const threadId = '460dc661-d839-48ce-a8ba-8cc729524608';
const otherThreadId = 'f01492e5-b78d-4d31-931d-b202b79c218a';

async function withCacheClient(run: (client: Client, stateDir: string) => Promise<void>) {
  const stateDir = await mkdtemp(join(tmpdir(), 'codex-cache-statusline-'));
  const client = new Client({ name: 'cache-statusline-test', version: '1.0.0' });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL('../src/cache-stats-stdio.js', import.meta.url))],
    env: { CODEX_CACHE_STATUSLINE_STATE_DIR: stateDir },
  });
  try {
    await client.connect(transport);
    await run(client, stateDir);
  } finally {
    await client.close();
    await rm(stateDir, { recursive: true, force: true });
  }
}

function snapshot(input: number, cached: number, id = threadId) {
  const total = {
    total_input_tokens: input,
    cache_read_input_tokens: cached,
    cache_write_input_tokens: 0,
    output_tokens: 20,
  };
  return { thread: { id, usage: { total } } };
}

function recordModelRequest(stateDir: string, usage: unknown, id = threadId, kind = 'sampling') {
  execFileSync(process.execPath, [fileURLToPath(new URL('../src/latest-model-usage.js', import.meta.url))], {
    env: { CODEX_CACHE_STATUSLINE_STATE_DIR: stateDir },
    input: JSON.stringify({ hook_event_name: 'PostModelRequest', kind, thread_id: id, token_usage: usage }),
  });
}

function textNode(label: string, color = 'status-usage') {
  return { type: 'text', props: { color }, children: [label] };
}

function query(client: Client, inputTokens: number, cachedInputTokens: number) {
  return client.callTool({ name: 'get_cache_stats', arguments: { inputTokens, cachedInputTokens } });
}

async function assertCacheLine(client: Client, state: unknown, label: string) {
  const result = await client.readResource({
    uri: footerUri,
    ...(state === undefined ? {} : { _meta: { [snapshotKey]: state } }),
  });
  assert.deepEqual(result.contents, [{
    uri: footerUri,
    mimeType: 'application/json',
    text: JSON.stringify(textNode(label)),
  }]);
}

test('状态栏可被发现，缺少单次用量时显示占位符', async () => {
  await withCacheClient(async (client) => {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map(tool => tool.name), ['get_cache_stats']);
    assert.deepEqual(tools[0]?._meta?.['openai/ui'], {
      entrypoints: [{ type: 'statusline', resourceUri: footerUri }],
    });
    const { resources } = await client.listResources();
    assert.deepEqual(resources.map(({ uri }) => uri), [footerUri]);

    await assertCacheLine(client, undefined, 'CH —');
    await assertCacheLine(client, snapshot(1000, 950), 'CH —');
  });
});

test('CH 使用对应线程最近一次采样请求，按包括缓存写入的总输入计算', async () => {
  await withCacheClient(async (client, stateDir) => {
    recordModelRequest(stateDir, { input_tokens: 1000, cached_input_tokens: 0 });
    await assertCacheLine(client, snapshot(1000, 0), 'CH —');

    const cumulative = snapshot(100000, 75950);
    recordModelRequest(stateDir, { input_tokens: 11375, cached_input_tokens: 10866, cache_write_input_tokens: 200 });
    await assertCacheLine(client, cumulative, 'CH95.5%');

    recordModelRequest(stateDir, { input_tokens: 1000, cached_input_tokens: 500 }, otherThreadId);
    recordModelRequest(stateDir, { input_tokens: 1000, cached_input_tokens: 20 }, threadId, 'compaction');
    await assertCacheLine(client, cumulative, 'CH95.5%');
    await assertCacheLine(client, snapshot(1000, 500, otherThreadId), 'CH50.0%');

    recordModelRequest(stateDir, { input_tokens: 1000, cached_input_tokens: 0 });
    await assertCacheLine(client, cumulative, 'CH0.0%');

    for (const usage of [null, { input_tokens: 0, cached_input_tokens: 0 }, {
      input_tokens: 1000, cached_input_tokens: 950, cache_write_input_tokens: 100,
    }]) {
      recordModelRequest(stateDir, usage);
      await assertCacheLine(client, cumulative, 'CH —');
    }
  });
});

test('状态栏优先显示当前速度和 CH，并按原生配色和已选顺序渲染字段', async () => {
  await withCacheClient(async (client, stateDir) => {
    const config = { statusline_items: [
      'model-with-reasoning', 'context-used', 'context-remaining', 'used-tokens',
      'total-input-tokens', 'total-output-tokens', 'permissions', 'fast-mode', 'run-state',
    ] };
    const { thread: { usage } } = snapshot(1000, 950);
    const model = {
      display_name: 'GPT-6.2-Sol',
      reasoning_level: 'max',
      service_tier: 'ultrafast',
      service_tier_display_name: 'Ultrafast',
    };
    const thread = {
      id: threadId,
      model,
      usage: { ...usage, context: { used_percentage: 28 } },
      permissions: { display_name: 'Default' },
      agent: { state: 'ready' },
    };
    recordModelRequest(stateDir, { input_tokens: 1000, cached_input_tokens: 950 });
    for (const [state, children] of [
      [{ config, thread }, [
        textNode('Ultrafast', 'status-mode'),
        textNode('CH95.0%'),
        textNode('GPT-6.2-Sol max', 'status-model'),
        textNode('Context 28% used'), textNode('Context 72% left'),
        textNode('70 used'), textNode('1K in'), textNode('20 out'),
        textNode('Default', 'status-mode'),
        textNode('Ready', 'status-state'),
      ]],
      [{ config, thread: {
        ...thread,
        id: otherThreadId,
        model: { ...model, service_tier: 'normal', service_tier_display_name: undefined },
        usage: undefined,
      } }, [
        textNode('Standard', 'status-mode'), textNode('CH —'),
        textNode('GPT-6.2-Sol max', 'status-model'),
        textNode('Default', 'status-mode'), textNode('Ready', 'status-state'),
      ]],
      [{ config: { statusline_items: ['model-with-reasoning'] }, thread }, [
        textNode('CH95.0%'), textNode('GPT-6.2-Sol max Ultrafast', 'status-model'),
      ]],
    ] as const) {
      const result = await client.readResource({ uri: footerUri, _meta: { [snapshotKey]: state } });
      assert.deepEqual(result.contents, [{
        uri: footerUri,
        mimeType: 'application/json',
        text: JSON.stringify({ type: 'row', props: { gap: 2 }, children }),
      }]);
    }
  });
});

test('手动计算不会改写页脚使用的最近一次采样', async () => {
  await withCacheClient(async (client, stateDir) => {
    recordModelRequest(stateDir, { input_tokens: 200, cached_input_tokens: 150 });
    const state = snapshot(1000, 500);
    assert.deepEqual((await query(client, 200, 150)).structuredContent, { hitRate: 0.75 });
    await assertCacheLine(client, state, 'CH75.0%');
    assert.deepEqual((await query(client, 200, 100)).structuredContent, { hitRate: 0.5 });
    await assertCacheLine(client, state, 'CH75.0%');
  });
});

test('手动查询保留精度，区分总输入为零和无效参数', async () => {
  await withCacheClient(async (client) => {
    assert.deepEqual((await query(client, 200, 0)).structuredContent, { hitRate: 0 });
    assert.deepEqual((await query(client, 84756, 79616)).structuredContent, { hitRate: 79616 / 84756 });
    assert.equal((await query(client, 200, -1)).isError, true);
    assert.deepEqual((await query(client, 0, 0)).structuredContent, { hitRate: null });
    const result = await query(client, 200, 201);
    assert.equal(result.isError, true);
    assert.deepEqual(result.content, [{ type: 'text', text: '缓存 token 数不能大于总输入 token 数。' }]);
  });
});
