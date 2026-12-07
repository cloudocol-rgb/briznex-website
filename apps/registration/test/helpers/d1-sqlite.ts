/**
 * D1-compatible adapter over Node's built-in SQLite, used only by tests. It runs the real
 * migrations and mirrors the D1 semantics the service relies on: parameter binding,
 * `meta.changes`, RETURNING rows, foreign keys on, and atomic batches.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import type { Db, DbResult, DbStatement } from '../../src/db.ts';

export interface TestDb extends Db {
  raw: DatabaseSync;
  /** Makes every following statement throw, to simulate a database outage. */
  failNext: (on: boolean) => void;
  queries: string[];
}

const MIGRATIONS = new URL('../../migrations/', import.meta.url);

export function createTestDb(): TestDb {
  const raw = new DatabaseSync(':memory:');
  raw.exec('PRAGMA foreign_keys = ON');
  for (const file of readdirSync(MIGRATIONS)
    .filter((f) => f.endsWith('.sql'))
    .sort())
    raw.exec(readFileSync(new URL(file, MIGRATIONS), 'utf8'));
  let failing = false;
  const queries: string[] = [];

  const exec = (sql: string, values: unknown[]): DbResult => {
    if (failing) throw new Error('simulated database failure');
    queries.push(sql);
    const stmt = raw.prepare(sql);
    const params = values.map((v) => (v === undefined ? null : v)) as SQLInputValue[];
    if (/\bRETURNING\b|^\s*SELECT/i.test(sql)) {
      const results = stmt.all(...params) as Record<string, unknown>[];
      return {
        success: true,
        results: results.map((r) => ({ ...r })),
        meta: { changes: results.length },
      };
    }
    const info = stmt.run(...params);
    return { success: true, results: [], meta: { changes: Number(info.changes) } };
  };

  const statement = (
    sql: string,
    values: unknown[] = [],
  ): DbStatement & { sql: string; values: unknown[] } => ({
    sql,
    values,
    bind: (...v: unknown[]) => statement(sql, v),
    run: async <T>() => exec(sql, values) as DbResult<T>,
    all: async <T>() => exec(sql, values) as DbResult<T>,
    first: async <T>() => ((exec(sql, values).results ?? [])[0] as T | undefined) ?? null,
  });

  return {
    raw,
    queries,
    failNext: (on) => {
      failing = on;
    },
    prepare: (sql) => statement(sql),
    async batch(statements) {
      if (failing) throw new Error('simulated database failure');
      raw.exec('BEGIN');
      try {
        const out = statements.map((s) => {
          const st = s as unknown as { sql: string; values: unknown[] };
          return exec(st.sql, st.values);
        });
        raw.exec('COMMIT');
        return out;
      } catch (error) {
        raw.exec('ROLLBACK');
        throw error;
      }
    },
  };
}
