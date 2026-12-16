import assert from 'node:assert/strict';
import test from 'node:test';
import { courses, courseFor, pageMetadata, navigation } from '../src/lib/navigation.mjs';
import { learningStep } from '../src/lib/learning-guide.mjs';
import { toolTrace, trainCharacterModel } from '../src/lib/lesson-data.mjs';

test('map steps follow the sidebar and all have a task', () => {
  const paths = courses.map(({ steps }) => steps.map(({ slug }) => slug));
  assert.deepEqual(paths[0], [
    'ai-from-scaling/01-understand-models', 'ai-from-scaling/02-train-a-model',
    'ai-from-scaling/03-build-a-harness', 'ai-from-scaling/04-experiments',
  ]);
  assert.deepEqual(paths[1], [
    'mcp-projects/pr-review', 'mcp-projects/codex-cache-statusline', 'mcp-projects/labx-stdio',
  ]);
  assert.deepEqual(paths[2], [
    'ai-communication/01-rpc', 'ai-communication/02-json-rpc', 'ai-communication/03-sse', 'ai-communication/05-failure',
  ]);
  assert.equal(courses[1].overview, '/mcp-projects/pr-review/');
  for (const course of courses) {
    const group = navigation.find((item) => item.course?.title === course.title);
    const start = course.steps[0].href === course.overview ? 0 : 1;
    assert.deepEqual(group.items.slice(start, start + course.steps.length).map((page) => page.slug),
      course.steps.map((step) => step.slug));
    for (const { slug, href } of course.steps) {
      assert.equal(courseFor(slug), course);
      assert.ok(learningStep(slug), slug);
      assert.equal(pageMetadata(href).track, pageMetadata(course.overview).track);
    }
  }
});

test('MCP has one topic and its optional groups stay outside the three-lesson route', () => {
  const topics = navigation.filter(({ label }) => label?.startsWith('MCP'));
  assert.equal(topics.length, 1);
  const { items } = topics[0];
  const groups = items.filter(({ items }) => items);
  assert.deepEqual(groups.map(({ label }) => label), ['远程天气与授权', '延伸阅读']);
  assert.ok(groups[1].items.some(({ label }) => label.startsWith('音乐选修')));
  for (const group of groups) {
    for (const { slug } of group.items) {
      assert.equal(pageMetadata(slug).track, group.label);
      assert.equal(courseFor(slug), undefined);
    }
  }
});

test('changing the visible context separates the distributions in the trained model', () => {
  const one = trainCharacterModel(1);
  const two = trainCharacterModel(2);
  assert.deepEqual(one.predictions[0].probabilities, one.predictions[1].probabilities);
  assert.deepEqual(one.predictions[1].probabilities, one.predictions[2].probabilities);
  assert.deepEqual(two.predictions.map(({ probabilities }) =>
    probabilities.indexOf(Math.max(...probabilities))), [0, 1, 2]);
  for (const [model, train, validation, fish] of [
    [one, '0.6448', '0.6771', '24.9'], [two, '0.4839', '0.5023', '96.9'],
  ]) {
    const { history, predictions } = model;
    assert.equal(history.length, 121);
    assert.equal(history[0].fish, 1 / 24);
    assert.equal(history[0].train.toFixed(4), '3.1781');
    assert.equal(history[120].train.toFixed(4), train);
    assert.equal(history[120].validation.toFixed(4), validation);
    assert.equal((history[120].fish * 100).toFixed(1), fish);
    assert.equal(predictions[0].probabilities[0], history[120].fish);
  }
});

test('an answer, a successful calculation and a successful write are separate outcomes', async () => {
  const normal = await toolTrace('success');
  const bad = await toolTrace('bad-json');
  const loop = await toolTrace('loop');
  assert.equal(normal.status, 'answered');
  assert.equal(normal.calls[1].result.remaining, 20);
  assert.equal(normal.calls[2].result.code, 'permission_denied');
  assert.equal(bad.status, 'answered');
  assert.equal(bad.calls.length, 1);
  assert.equal(bad.calls[0].result.code, 'tool_error');
  assert.equal(loop.status, 'limit_reached');
  assert.equal(loop.rounds, 4);
  assert.equal(loop.calls.length, 4);
  assert.ok(loop.calls.every(({ name, result }) => name === 'read_plan' && result.ok));
});
