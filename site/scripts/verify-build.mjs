import { existsSync, globSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const output = fileURLToPath(new URL('../dist/', import.meta.url));
const pages = globSync('**/*.html', { cwd: output });
if (!pages.length) throw new Error('没有找到构建页面，请先运行 Astro 构建。');

const errors = new Set();
const assets = new Set();
const routes = new Map();
const references = [];
let lessons = 0;
for (const page of pages) {
  const html = readFileSync(resolve(output, page), 'utf8');
  const path = '/' + page.replace(/index\.html$/, '');
  const anchors = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
  if (html.includes(' data-learning-guide')) {
    lessons += 1;
    if ([...html.matchAll(/\sid="learning-step-start"/g)].length !== 1) errors.add(`${path} 当前任务需要唯一的跳转位置`);
  }
  const route = { anchors };
  routes.set(path, route);
  for (const [tag, href] of html.matchAll(/<(?:a|link|img|script|source)\b[^>]*?\s(?:href|src)="([^"]+)"[^>]*>/g)) {
    // 只检查生成站内的页面、锚点和资源。登录接口由 Pages Functions 提供。
    if (!/^(?:#|\/(?!\/|api\/))/.test(href)) continue;
    const url = new URL(href, 'https://localhost' + path);
    const to = decodeURIComponent(url.pathname);
    if (to.endsWith('/') || to.endsWith('.html')) {
      references.push({ path, to, hash: decodeURIComponent(url.hash.slice(1)) });
      const direction = tag.match(/\srel="(prev|next)"/)?.[1];
      if (direction) route[direction] = to;
    } else if (!assets.has(to)) {
      assets.add(to);
      if (!existsSync(resolve(output, '.' + to))) errors.add(`${path} 缺少资源 ${to}`);
    }
  }
}

for (const { path, to, hash } of references) {
  const target = routes.get(to);
  if (!target || (hash && !target.anchors.has(hash))) {
    errors.add(`${path} 无法跳转至 ${to}${hash && '#' + hash}`);
  }
}

for (const [path, { prev, next }] of routes) {
  if (prev && routes.get(prev)?.next !== path) errors.add(`${path} 与上一页 ${prev} 不对应`);
  if (next && routes.get(next)?.prev !== path) errors.add(`${path} 与下一页 ${next} 不对应`);
  const seen = new Set();
  for (let at = path; at; at = routes.get(at)?.next) {
    if (seen.has(at)) {
      errors.add(`翻页路径形成回环 ${at}`);
      break;
    }
    seen.add(at);
  }
}
if (errors.size) throw new Error([...errors].join('\n'));
console.log(`已验证 ${pages.length} 个页面的站内链接、锚点、翻页路径与 ${assets.size} 个静态资源。`);
console.log(`已验证 ${lessons} 个当前任务的跳转位置。`);
