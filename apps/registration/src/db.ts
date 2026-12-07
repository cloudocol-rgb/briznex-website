/**
 * The subset of the Cloudflare D1 binding this service uses. Keeping it small lets the tests run
 * the same SQL against Node's built-in SQLite (test/helpers/d1-sqlite.ts).
 * Every query is parameterised: values are only ever passed through `bind()`.
 */
export interface DbResult<T = Record<string, unknown>> {
  success: boolean;
  results?: T[];
  meta: { changes: number };
}

export interface DbStatement {
  bind(...values: unknown[]): DbStatement;
  run<T = Record<string, unknown>>(): Promise<DbResult<T>>;
  all<T = Record<string, unknown>>(): Promise<DbResult<T>>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
}

export interface Db {
  prepare(sql: string): DbStatement;
  /** Runs the statements in one transaction: all commit or none do (D1 `batch()`). */
  batch(statements: DbStatement[]): Promise<DbResult[]>;
}
