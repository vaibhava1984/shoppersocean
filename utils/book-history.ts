/**
 * Keeps only the identity fields needed to display old purchases and author
 * sales after the full book content and its files have been permanently removed.
 */
export async function ensureBookHistoryTable(db: { prepare(query: string): { run(): Promise<unknown> } }) {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS book_history_snapshots (
      book_id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      author_id TEXT,
      language TEXT,
      deleted_at TEXT NOT NULL
    )
  `).run();
}
