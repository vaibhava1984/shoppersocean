/**
 * Stores the minimum book identity needed to keep historical purchases and
 * author sales readable after a book's content record is permanently removed.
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
