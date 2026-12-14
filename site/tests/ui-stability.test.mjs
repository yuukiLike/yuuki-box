import assert from 'node:assert/strict';
import test from 'node:test';
import { editors, placeMenu, requestFrame, unwrappedWidth } from '../src/lib/ui-stability.mjs';

test('短请求立即互斥，结束后不补显示取消按钮', () => {
  for (const time of [0, 65, 80, 200, 395]) {
    const frame = requestFrame(time, 80, true);
    assert.equal(frame.pending, time < 80);
    assert.equal(frame.cancel, false);
    assert.equal(frame.body, time < 80 ? 'echo' : 'pulse');
  }
  assert.equal(requestFrame(200, 200, true).cancel, false);
});

test('同一次慢请求对照按钮宽度、标签、等待提示和内容', () => {
  const times = [-1, 65, 199, 200, 395, 900];
  const old = times.map(t => requestFrame(t, 900, false));
  const next = times.map(t => requestFrame(t, 900, true));
  assert.deepEqual(old.map(f => f.width), [128, 93, 93, 93, 93, 128]);
  assert.equal(old[1].body, null);
  assert.equal(old.at(-1).wire, false);
  assert.deepEqual(next.map(f => f.cancel), [false, false, false, true, true, false]);
  assert.ok(next.every(f => f.width === 108 && f.wire));
  assert.deepEqual(next.map(f => f.body), ['echo', 'echo', 'echo', 'echo', 'echo', 'pulse']);
});

test('长行溢出量以编辑区可见宽度为基准，700 px 改用单栏', () => {
  assert.deepEqual(editors.map(e => unwrappedWidth - e.before), [759, 729, 761]);
  assert.deepEqual(editors.map(e => e.after), [338, 360, 670]);
  const payload = JSON.stringify({ name: 'echo', arguments: { message: 'x'.repeat(96) } });
  assert.ok(editors.every(e => e.lines.reduce((n, length) => n + length, 0) === payload.length));
});

test('可见区域变短后，菜单移到按钮上方并限高，页面上滑后恢复完整高度', () => {
  assert.equal(placeMenu(340, 840, true).height, 391);
  assert.equal(placeMenu(340, 520, false).covered, 255);
  assert.deepEqual(placeMenu(340, 520, true), { top: 10, height: 324, up: true, covered: 0 });
  assert.deepEqual(placeMenu(60, 520, true), { top: 104, height: 391, up: false, covered: 0 });
});
