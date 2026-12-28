// A D1 look-alike over node:sqlite, so auth tests run the real SQL and migrations.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function testDb(): D1Database {
  const sqlite = new DatabaseSync(':memory:');
  for (const file of ['0001_initial_schema.sql', '0027_passkeys.sql']) {
    sqlite.exec(readFileSync(fileURLToPath(new URL(`../../../migrations/${file}`, import.meta.url)), 'utf8'));
  }
  const prepare = (sql: string) => {
    let args: any[] = [];
    const statement = {
      bind: (...values: any[]) => ((args = values), statement),
      first: async () => sqlite.prepare(sql).get(...args) ?? null,
      all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
      run: async () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...args).changes) } }),
    };
    return statement;
  };
  return {
    prepare,
    batch: async (statements: { run(): Promise<unknown> }[]) => Promise.all(statements.map((s) => s.run())),
  } as unknown as D1Database;
}
