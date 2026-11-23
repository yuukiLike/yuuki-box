import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { json } from 'node:stream/consumers';
import { z } from 'zod';

const stateDir = process.env.CODEX_CACHE_STATUSLINE_STATE_DIR ?? join(homedir(), '.codex', 'cache-statusline');
export const threadIdSchema = z.uuid();
const tokenCount = z.int().nonnegative();
const usageSchema = z.object({
  input_tokens: tokenCount,
  cached_input_tokens: tokenCount,
  cache_write_input_tokens: tokenCount.default(0),
}).refine(({ input_tokens, cached_input_tokens, cache_write_input_tokens }) =>
  cache_write_input_tokens <= input_tokens - cached_input_tokens,
);
const modelRequestSchema = z.object({
  hook_event_name: z.literal('PostModelRequest'),
  kind: z.literal('sampling'),
  thread_id: threadIdSchema,
  token_usage: usageSchema.nullish().catch(undefined),
});

export async function readLatestModelUsage(threadId: string) {
  try {
    const data: unknown = JSON.parse(await readFile(join(stateDir, `${threadId}.json`), 'utf8'));
    return usageSchema.safeParse(data).data;
  } catch (error) {
    if (error instanceof SyntaxError || (error instanceof Error && 'code' in error && error.code === 'ENOENT')) {
      return undefined;
    }
    throw error;
  }
}

if (import.meta.main) {
  const event = modelRequestSchema.safeParse(await json(process.stdin));
  if (event.success) {
    const { thread_id: threadId, token_usage: usage } = event.data;
    await mkdir(stateDir, { recursive: true, mode: 0o700 });
    const pending = join(stateDir, `.${threadId}.${randomUUID()}.tmp`);
    try {
      await writeFile(pending, JSON.stringify(usage ?? null), { mode: 0o600, flag: 'wx' });
      await rename(pending, join(stateDir, `${threadId}.json`));
    } finally {
      await rm(pending, { force: true });
    }
  }
}
