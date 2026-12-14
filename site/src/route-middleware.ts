import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { pageMetadata } from './lib/navigation.mjs';

// Starlight 默认把整个侧栏串成一条路线。只有正文明确指定的跳转可以跨专题。
export const onRequest = defineRouteMiddleware(({ locals }) => {
  const { entry, pagination } = locals.starlightRoute;
  const track = pageMetadata(entry.id)?.track;
  for (const direction of ['prev', 'next'] as const) {
    const target = pagination[direction];
    if (target && !entry.data[direction] && pageMetadata(target.href)?.track !== track) {
      pagination[direction] = undefined;
    }
  }
});
