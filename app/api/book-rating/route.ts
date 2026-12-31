import { NextResponse } from "next/server";
import { getD1 } from "@/utils/cloudflare/d1";
import { requireUser } from "@/utils/auth/requireUser";
import { getCurrentUser } from "@/utils/auth/session";
import { addAdminNotification } from "@/utils/adminNotifications";

async function ensureBookRatings(db: any) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS book_ratings (
    id TEXT PRIMARY KEY,
    book_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(book_id, user_id)
  )`).run();
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_book_ratings_book_id ON book_ratings(book_id)").run();
  // Retire legacy stars stored with comments. Comments themselves remain untouched.
  await db.prepare("UPDATE testimonials SET rating=0 WHERE book_id IS NOT NULL AND COALESCE(rating,0)<>0").run();
}

export async function GET(request: Request) {
  try {
    const bookId = new URL(request.url).searchParams.get("bookId")?.trim();
    if (!bookId) return NextResponse.json({ error: "Book ID is required." }, { status: 400 });
    const db = getD1();
    if (!db) return NextResponse.json({ error: "Cloudflare database is unavailable." }, { status: 503 });
    await ensureBookRatings(db);
    const book = await db.prepare("SELECT id FROM books WHERE id=? AND COALESCE(is_deleted,0)=0 LIMIT 1").bind(bookId).first();
    if (!book) return NextResponse.json({ error: "Book not found." }, { status: 404 });
    const summary = await db.prepare("SELECT COUNT(*) AS total, COALESCE(AVG(rating),0) AS average FROM book_ratings WHERE book_id=?").bind(bookId).first<any>();
    const user = await getCurrentUser();
    let myRating = 0;
    if (user?.id) {
      const mine = await db.prepare("SELECT rating FROM book_ratings WHERE book_id=? AND user_id=? LIMIT 1").bind(bookId, String(user.id)).first<any>();
      myRating = Number(mine?.rating || 0);
    }
    return NextResponse.json({ total: Number(summary?.total || 0), average: Number(summary?.average || 0), myRating }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Book rating GET failed:", error);
    return NextResponse.json({ error: "Unable to load book ratings." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const identity = await requireUser();
    if (!identity) return NextResponse.json({ error: "Please sign in to rate this book." }, { status: 401 });
    const body = await request.json().catch(() => ({}));
    const bookId = String(body.bookId || "").trim();
    const rating = Number(body.rating);
    if (!bookId || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Please choose between 1 and 5 stars." }, { status: 400 });
    }
    const db = getD1();
    if (!db) return NextResponse.json({ error: "Cloudflare database is unavailable." }, { status: 503 });
    await ensureBookRatings(db);
    const book = await db.prepare("SELECT id,title FROM books WHERE id=? AND COALESCE(is_deleted,0)=0 LIMIT 1").bind(bookId).first<any>();
    if (!book) return NextResponse.json({ error: "Book not found." }, { status: 404 });
    const userId = String(identity.profile.id);
    const now = new Date().toISOString();
    await db.prepare(`INSERT INTO book_ratings(id,book_id,user_id,rating,created_at,updated_at)
      VALUES(?,?,?,?,?,?)
      ON CONFLICT(book_id,user_id) DO UPDATE SET rating=excluded.rating, updated_at=excluded.updated_at`)
      .bind(crypto.randomUUID(), bookId, userId, rating, now, now).run();
    await addAdminNotification(db, {
      type: "book_review",
      title: "New book rating",
      message: "A reader submitted a " + rating + "-star rating for “" + String(book.title || "a book") + "”.",
      details: { bookId, rating, activity: "rating" }
    });
    const summary = await db.prepare("SELECT COUNT(*) AS total, COALESCE(AVG(rating),0) AS average FROM book_ratings WHERE book_id=?").bind(bookId).first<any>();
    return NextResponse.json({ success: true, total: Number(summary?.total || 0), average: Number(summary?.average || 0), myRating: rating }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Book rating POST failed:", error);
    return NextResponse.json({ error: "Unable to submit your rating." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const identity = await requireUser();
    if (!identity) return NextResponse.json({ error: "Please sign in to clear your rating." }, { status: 401 });
    const body = await request.json().catch(() => ({}));
    const bookId = String(body.bookId || "").trim();
    if (!bookId) return NextResponse.json({ error: "Book ID is required." }, { status: 400 });
    const db = getD1();
    if (!db) return NextResponse.json({ error: "Cloudflare database is unavailable." }, { status: 503 });
    await ensureBookRatings(db);
    await db.prepare("DELETE FROM book_ratings WHERE book_id=? AND user_id=?").bind(bookId, String(identity.profile.id)).run();
    const summary = await db.prepare("SELECT COUNT(*) AS total, COALESCE(AVG(rating),0) AS average FROM book_ratings WHERE book_id=?").bind(bookId).first<any>();
    return NextResponse.json({ success: true, total: Number(summary?.total || 0), average: Number(summary?.average || 0), myRating: 0 }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Book rating DELETE failed:", error);
    return NextResponse.json({ error: "Unable to clear your rating." }, { status: 500 });
  }
}
