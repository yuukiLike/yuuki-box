import assert from 'node:assert/strict';
import { Client, InMemoryTransport } from '@modelcontextprotocol/client';
import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { amounts, reviewPrompt, reviewVersion, uri } from './handlers.mjs';

const fixed = process.argv.includes('--fixed');
const { readPullRequest, checkShipping } = reviewVersion(fixed);
const server = new McpServer({ name: 'shipping-review', version: '1.0.0' });

server.registerPrompt('review_pr', {
  argsSchema: z.object({ focus: z.enum(['boundary', 'tests']) }),
}, reviewPrompt);
server.registerResource('pr_42', uri, { mimeType: 'text/plain' }, readPullRequest);
server.registerTool('check_shipping', {
  description: '运行运费函数，核对订单运费。',
  inputSchema: z.object({ amount: z.int().nonnegative() }),
  outputSchema: z.object({
    amount: z.number(), expected: z.number(), actual: z.number(), passed: z.boolean(),
  }),
}, checkShipping);

// 两端走 SDK 的内存传输。只记录这个离线示例自己发出的消息。
const [hostSide, serverSide] = InMemoryTransport.createLinkedPair();
for (const [side, direction] of [[hostSide, 'Host → Server'], [serverSide, 'Server → Host']]) {
  const send = side.send.bind(side);
  side.send = (message, options) => {
    console.log(direction, JSON.stringify(message, null, 2));
    return send(message, options);
  };
}

const client = new Client({ name: 'review-client', version: '1.0.0' });
try {
  await server.connect(serverSide);
  await client.connect(hostSide);
  await client.listPrompts();
  await client.listResources();
  await client.listTools();

  // 换目标只取提示词。确认两个目标引用同一份 PR 后，由 Host 主动读取一次。
  const links = [];
  for (const focus of ['boundary', 'tests']) {
    const prompt = await client.getPrompt({ name: 'review_pr', arguments: { focus } });
    const link = prompt.messages.find(({ content }) => content.type === 'resource_link')?.content;
    links.push(link?.uri);
  }
  assert.deepEqual(links, [uri, uri]);
  const pr = await client.readResource({ uri: links[0] });
  assert.equal(pr.contents[0].uri, uri);

  const rows = [];
  for (const amount of amounts) {
    const result = await client.callTool({ name: 'check_shipping', arguments: { amount } });
    rows.push(result.structuredContent);
  }
  console.table(rows);
  assert.deepEqual(rows.filter(row => !row.passed).map(row => row.amount), fixed ? [] : [100]);
} finally {
  await client.close();
  await server.close();
}
