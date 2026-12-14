import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

test('对照演示重启后读取原项目，再用同一连接读取空项目', () => {
  const demo = fileURLToPath(new URL('../src/demo.js', import.meta.url));
  const log = execFileSync(process.execPath, [demo, '--compare'], { encoding: 'utf8', timeout: 15_000 });
  assert.match(log, /saved=true[\s\S]+原服务进程已关闭[\s\S]+found=true[\s\S]+project=another-project[\s\S]+found=false/);
  const paths = [...log.matchAll(/^\[文件\] (.+)$/gm)].map((match) => match[1]);
  assert.equal(paths.length, 2);
  assert.equal(paths[0], paths[1]);
});
