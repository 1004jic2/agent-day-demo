import { approveAll, CopilotClient, defineTool } from '@github/copilot-sdk';
import { compileSpecStream, validateSpec, type Spec } from '@json-render/core';

import { catalog } from '@repo/ui/generative-catalog';

import { env } from '@/config/env';
import { runReadOnly, schemaText } from '@/lib/readonly-db';
import { saveQuery } from '@/lib/saved-queries';
import { uiNotes } from '@/lib/ui-notes';

const g = globalThis as unknown as { copilotClient?: Promise<CopilotClient> };

const getClient = () => {
  g.copilotClient ??= (async () => {
    const token = process.env.COPILOT_GITHUB_TOKEN ?? process.env.GITHUB_TOKEN;
    const client = new CopilotClient(token ? { gitHubToken: token } : {});
    await client.start();
    return client;
  })();
  return g.copilotClient;
};

const RULES = [
  'Use only the catalog blocks.',
  'Every number comes from query_database; never invent one.',
  'A list is a DataTable with no LIMIT in its query (the server pages it).',
  'Name table columns for people in the question language with AS "…" and round decimals to two places.',
  'A follow-up question keeps the earlier conditions.',
  'Write labels in the language of the question.',
  'Answer with the JSONL spec patches only.',
];

export const generateUi = async (question: string, history: string[]): Promise<Spec> => {
  const client = await getClient();
  const system = [
    catalog.prompt({ customRules: RULES }),
    '데이터베이스 스키마:\n' + (await schemaText()),
    '데이터 의미:\n' + uiNotes.map((n) => `- ${n}`).join('\n'),
  ].join('\n\n');

  const session = await client.createSession({
    model: env.GENERATIVE_UI_MODEL,
    onPermissionRequest: approveAll,
    tools: [
      defineTool('query_database', {
        description: 'Run one read-only SELECT on the database and return up to 50 rows.',
        parameters: { type: 'object', properties: { sql: { type: 'string' } }, required: ['sql'] },
        handler: async (args: { sql: string }) => {
          try {
            const { rows } = await runReadOnly(args.sql, 50);
            return JSON.stringify(rows);
          } catch (e) {
            return `error: ${(e as Error).message}`;
          }
        },
      }),
    ],
    availableTools: ['query_database'],
    systemMessage: { mode: 'replace', content: system },
  });

  try {
    const prompt = history.length ? `이전 질문: ${history.join(' / ')}\n\n질문: ${question}` : question;
    const reply = await session.sendAndWait({ prompt }, 90_000);
    const text = reply?.data.content ?? '';
    const spec = compileSpecStream(text.replace(/```(?:json|jsonl)?/g, '')) as unknown as Spec;
    const allowed = new Set(catalog.componentNames);
    for (const el of Object.values(spec.elements ?? {})) {
      if (!allowed.has(el.type)) throw new Error('허용되지 않은 블록');
    }
    const issues = validateSpec(spec);
    if (!issues.valid) throw new Error('화면 형식이 올바르지 않습니다');
    for (const el of Object.values(spec.elements)) {
      if (el.type === 'DataTable') el.props = { ...el.props, query: saveQuery(String(el.props.query)) };
    }
    return spec;
  } finally {
    await session.disconnect();
  }
};
