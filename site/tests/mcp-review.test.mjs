import test from 'node:test';
import assert from 'node:assert/strict';
import { amounts, reviewPrompt, reviewVersion, uri } from '../../examples/mcp/minimal/pr-review/handlers.mjs';

test('切换目标改变审查指令，保留同一条 PR 资源链接', () => {
  const [boundary, tests] = ['boundary', 'tests'].map(focus => reviewPrompt({ focus }).messages);
  assert.match(boundary[0].content.text, /边界错误/);
  assert.match(tests[0].content.text, /回归测试/);
  assert.deepEqual(boundary[1], tests[1]);
  assert.equal(boundary[1].content.type, 'resource_link');
  assert.equal(boundary[1].content.uri, uri);
});

test('读取的源码与实际执行的运费函数一致，修复只影响 100 元的订单', () => {
  for (const fixed of [false, true]) {
    const { readPullRequest, checkShipping } = reviewVersion(fixed);
    const [pr] = readPullRequest(new URL(uri)).contents;
    assert.equal(pr.uri, uri);
    assert.ok(pr.text.includes(fixed ? 'amount >= 100' : 'amount > 100'));
    assert.deepEqual(amounts.map(amount => checkShipping({ amount }).structuredContent), [
      { amount: 99, expected: 8, actual: 8, passed: true },
      { amount: 100, expected: 0, actual: fixed ? 0 : 8, passed: fixed },
      { amount: 101, expected: 0, actual: 0, passed: true },
    ]);
  }
});
