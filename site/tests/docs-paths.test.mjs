import assert from 'node:assert/strict';
import { globSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import repositoryMarkdown, { documentId, documentUrl, docsRoot, repositoryRoot, resolveDocumentLink } from '../src/lib/docs-paths.mjs';

const source = resolve(docsRoot, 'kv-cache/README.md');

test('all repository Markdown files have distinct routes, including directory README pages', () => {
  const files = [...globSync('**/*.md', { cwd: docsRoot })];
  assert.ok(files.length > 30);
  assert.equal(new Set(files.map(documentId)).size, files.length);
  assert.equal(documentId('README.md'), 'guide');
  assert.equal(documentId('kv-cache/README.md'), 'kv-cache');
  assert.equal(documentId('wasm/README.md'), 'wasm');
});

test('Markdown links preserve anchors and Chinese paths', () => {
  assert.equal(resolveDocumentLink('02-attention-and-kv.md#prefill', source), '/kv-cache/02-attention-and-kv/#prefill');
  assert.equal(resolveDocumentLink('../README.md', source), '/guide/');
  assert.equal(documentUrl('tts/让-Yuuki-开口说第一句话.md'), '/tts/%E8%AE%A9-Yuuki-%E5%BC%80%E5%8F%A3%E8%AF%B4%E7%AC%AC%E4%B8%80%E5%8F%A5%E8%AF%9D/');
});

test('lab pages and downloadable sources point to local built routes', () => {
  assert.equal(resolveDocumentLink('../../site/src/pages/labs/kv-memory.astro', source), '/labs/kv-memory/');
  assert.equal(resolveDocumentLink('../../site/src/pages/index.astro', source), '/');
  assert.equal(resolveDocumentLink('../../examples/mcp/', source), '/#mcp-projects');
  assert.equal(resolveDocumentLink('labs/prefix-cache.mjs', source), '/source/kv-cache/labs/prefix-cache.mjs');
  assert.equal(resolveDocumentLink('../ai-communication/labs/01-rpc.ts', source), '/source/ai-communication/labs/01-rpc.ts');
});

test('repository code links preserve line numbers and other local checkouts remain non-links', () => {
  const file = resolve(repositoryRoot, 'examples/shared/runtime/Sources/main.swift');
  assert.equal(resolveDocumentLink(`${file}:356`, source), 'https://github.com/yuukiLike/yuuki-box/blob/main/examples/shared/runtime/Sources/main.swift#L356');
  assert.equal(resolveDocumentLink('/Users/chp/explore/zed/crates/gpui/src/lib.rs:5', source), null);
  assert.equal(resolveDocumentLink('https://example.com/a', source), 'https://example.com/a');
});

test('absolute checkout links use the same documentation and public asset routes as relative links', () => {
  assert.equal(resolveDocumentLink(`${resolve(docsRoot, 'kv-cache/README.md')}#prefill`, source), '/kv-cache/#prefill');
  assert.equal(resolveDocumentLink(encodeURI(resolve(docsRoot, 'tts/让-Yuuki-开口说第一句话.md')), source), '/tts/%E8%AE%A9-Yuuki-%E5%BC%80%E5%8F%A3%E8%AF%B4%E7%AC%AC%E4%B8%80%E5%8F%A5%E8%AF%9D/');
  assert.equal(resolveDocumentLink(`${resolve(repositoryRoot, 'site/public/diagrams/codex-cloud-first-task.svg')}?v=1`, source), '/diagrams/codex-cloud-first-task.svg?v=1');
});

test('site-root URLs remain unchanged when recognizing absolute checkout paths', () => {
  for (const target of ['/codex-cloud/', '/diagrams/codex-cloud-first-task.svg?v=1', '/source/kv-cache/labs/prefix-cache.mjs', '/search?q=100%', '/#top', '//example.com/a']) {
    assert.equal(resolveDocumentLink(target, source), target);
  }
});

test('public diagram images and their full-size links share a local URL while other images keep their source', () => {
  const document = resolve(docsRoot, 'ai-ideas/01-ideas-map.md');
  const target = '../../site/public/diagrams/ai-ideas-map.svg';
  assert.equal(resolveDocumentLink(target, document), '/diagrams/ai-ideas-map.svg');
  const tree = { type: 'root', children: [
    { type: 'heading', depth: 2, children: [{ type: 'text', value: '独立审查与返修' }] },
    { type: 'image', url: target, alt: '两项已有设想与五个新方向' },
    { type: 'image', url: 'local-image.png', alt: '交给 Astro 处理的图片' },
    { type: 'image', url: 'https://example.com/image.png', alt: '远程图片' },
  ] };
  repositoryMarkdown()(tree, { path: document });
  const images = tree.children.filter(node => node.type === 'image');
  assert.equal(images[0].url, '/diagrams/ai-ideas-map.svg');
  assert.equal(images[0].alt, '两项已有设想与五个新方向');
  assert.equal(images[1].url, 'local-image.png');
  assert.equal(images[2].url, 'https://example.com/image.png');
});

test('rendering links the current task to its section and rewrites Markdown links', () => {
  const section = { type: 'heading', depth: 2, children: [{ type: 'text', value: '实验一：输入变化与缓存失效' }] };
  const tree = { type: 'root', children: [
    { type: 'heading', depth: 1, children: [{ type: 'text', value: 'Title' }] },
    { type: 'paragraph', children: [{ type: 'link', url: '../README.md', children: [{ type: 'text', value: '导航' }] }] },
    section,
  ] };
  repositoryMarkdown()(tree, { path: source });
  assert.equal(tree.children.length, 3);
  assert.equal(tree.children[0].children[0].url, '/guide/');
  assert.equal(tree.children[1].value, '<span id="learning-step-start"></span>');
  assert.equal(tree.children[2], section);
});

test('a renamed task section is reported during rendering', () => {
  const tree = { type: 'root', children: [
    { type: 'heading', depth: 2, children: [{ type: 'text', value: '新标题' }] },
  ] };
  assert.throws(() => repositoryMarkdown()(tree, { path: source }), /找不到当前任务的章节/);
});

test('the interactive experiment only replaces the marked Mermaid diagram', () => {
  const diagram = { type: 'code', lang: 'mermaid', value: 'sequenceDiagram' };
  const example = { type: 'code', lang: 'ts', value: 'server.registerTool()' };
  const heading = { type: 'heading', depth: 2, children: [{ type: 'text', value: '页脚已经显示，工具调用了几次' }] };
  const tree = { type: 'root', children: [heading, { ...diagram, meta: 'experiment' }, example, diagram] };
  repositoryMarkdown()(tree, { path: resolve(docsRoot, 'mcp-projects/labx-stdio.md') });
  assert.deepEqual(tree.children.slice(1), [heading, example, diagram]);
});
