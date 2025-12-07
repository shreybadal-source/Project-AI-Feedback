import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import { Pool } from 'pg';

let dbInstance: any = null;

// Universal DB Wrapper to support both SQLite (Local) and Postgres (Prod/Neon)
// This allows us to switch databases without rewriting API logic.
class PostgresAdapter {
  pool: Pool;

  constructor(connectionString: string) {
    this.pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false } // Required for Neon
    });
  }

  // Convert SQLite "?" placeholders to Postgres "$1, $2..."
  private convertQuery(originalSql: string): string {
    let paramCount = 1;
    return originalSql.replace(/\?/g, () => `$${paramCount++}`);
  }

  async exec(sql: string) {
    // PG doesn't support multiple statements in one query easily via simple query() usually,
    // but let's try. If strict schema init, we might split.
    // For simple CREATE TABLE, it works.
    const client = await this.pool.connect();
    try {
      await client.query(sql);
    } finally {
      client.release();
    }
  }

  async all(sql: string, ...params: any[]) {
    const query = this.convertQuery(sql);
    const { rows } = await this.pool.query(query, params.flat());
    // params.flat() because sqlite wrapper often takes array as second arg or varargs
    // We'll normalize in the main function.
    return rows;
  }

  async run(sql: string, ...params: any[]) {
    const query = this.convertQuery(sql);
    await this.pool.query(query, params.flat());
    return { lastID: null }; // PG doesn't return lastID easily without returning clause
  }
}

export async function getDB() {
  if (dbInstance) return dbInstance;

  const dbUrl = process.env.DATABASE_URL || '';

  // STRATEGY 1: PostgreSQL (Neon / Production)
  if (dbUrl.startsWith('postgres') || dbUrl.startsWith('postgresql')) {
    console.log("🔌 Connecting to PostgreSQL...");
    const adapter = new PostgresAdapter(dbUrl);

    // Initialize Schema for PG
    // Note: PG syntax has SERIAL or different text types, but for this simple app standard SQL is mostly compatible.
    // We might need to adjust table creation if it fails.
    const initSql = `
            CREATE TABLE IF NOT EXISTS reviews (
              id TEXT PRIMARY KEY,
              rating INTEGER,
              content TEXT,
              response TEXT,
              summary TEXT,
              action TEXT,
              promptVersion TEXT,
              metadata TEXT,
              createdAt TIMESTAMP
            );
            
            CREATE TABLE IF NOT EXISTS logs (
              id TEXT PRIMARY KEY,
              prompt TEXT,
              output TEXT,
              version TEXT,
              timestamp TIMESTAMP
            );
        `;
    // We catch errors just in case tables exist or syntax variance
    try {
      await adapter.exec(initSql);
    } catch (e) {
      console.error("Schema Init Error (PG):", e);
    }

    dbInstance = adapter;
    return dbInstance;
  }

  // STRATEGY 2: SQLite (Local Fallback)
  console.log("🔌 Connecting to SQLite...");
  const filename = dbUrl.replace('file:', '') || './database.sqlite';

  dbInstance = await open({
    filename,
    driver: sqlite3.Database
  });

  await dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      rating INTEGER,
      content TEXT,
      response TEXT,
      summary TEXT,
      action TEXT,
      promptVersion TEXT,
      metadata TEXT,
      createdAt TEXT
    );
    
    CREATE TABLE IF NOT EXISTS logs (
      id TEXT PRIMARY KEY,
      prompt TEXT,
      output TEXT,
      version TEXT,
      timestamp TEXT
    );
  `);

  return dbInstance;
}
