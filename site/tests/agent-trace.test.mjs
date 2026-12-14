import assert from 'node:assert/strict';
import test from 'node:test';
import { reviewTrace, scenarios } from '../src/lib/agent-trace.mjs';

const traces = Object.fromEntries(scenarios.map(({ id, events }) => [id, reviewTrace(events)]));
const at = (trace, event) => trace.find((step) => step.event === event);

test('the task number is available before the single review starts', () => {
  for (const trace of Object.values(traces)) {
    assert.equal(at(trace, 'ack').runs, 0);
    assert.equal(at(trace, 'dispatch').runs, 1);
    assert.equal(trace.at(-1).runs, 1);
  }
});

test('a saved report survives a disconnect and is delivered only on retrieval', () => {
  const { normal, reconnect } = traces;
  assert.equal(at(reconnect, 'disconnect').state, '审查中');
  for (const trace of [normal, reconnect]) {
    assert.equal(at(trace, 'report').state, '已完成');
    assert.equal(at(trace, 'report').receipt, '报告已保存');
    assert.equal(trace.at(-1).receipt, '报告已送达');
  }
  assert.equal(at(reconnect, 'reconnect').receipt, '报告已保存');
});

test('new input resumes the pending review', () => {
  const { input } = traces;
  assert.equal(at(input, 'ask').state, '待补充');
  assert.equal(at(input, 'resume').state, '审查中');
  assert.equal(input.at(-1).receipt, '报告已送达');
});

test('cancellation needs confirmation and a late message cannot deliver a report', () => {
  const { cancel } = traces;
  assert.equal(at(cancel, 'cancel').state, '审查中');
  assert.equal(at(cancel, 'stopped').state, '已取消');
  assert.equal(at(cancel, 'late').state, '已取消');
  assert.equal(cancel.at(-1).receipt, '暂无报告');
});
