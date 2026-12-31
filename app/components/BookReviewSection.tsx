"use client"

import { useCallback, useEffect, useState } from "react"
import type { ReactNode } from "react"
import { Star, MessageCircle, Trash2, X, Sparkles } from "lucide-react"

type Comment = {
  id: string
  description: string
  users: string
  user_id?: string
  parent_id?: string | null
  created_at?: string
  is_admin?: number
}

type RatingSummary = { total: number; average: number; myRating: number }

function RatingStars({ value, size = "large" }: { value: number; size?: "small" | "large" }) {
  const dimension = size === "large" ? "h-8 w-8 sm:h-9 sm:w-9" : "h-4 w-4"
  return <span className="inline-flex items-center gap-1" aria-label={`${value.toFixed(1)} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((star) => {
      const fill = Math.max(0, Math.min(100, (value - star + 1) * 100))
      return <span key={star} className={`relative inline-block ${dimension}`}>
        <Star className={`absolute inset-0 ${dimension} fill-slate-200 text-slate-300`} strokeWidth={1.5} />
        <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill}%` }}>
          <Star className={`${dimension} fill-amber-400 text-amber-500 drop-shadow-sm`} strokeWidth={1.5} />
        </span>
      </span>
    })}
  </span>
}

export default function BookReviewSection({ bookId, userId, isAdmin = false }: { bookId: string; userId?: string; isAdmin?: boolean }) {
  const [comments, setComments] = useState<Comment[]>([])
  const [description, setDescription] = useState("")
  const [replyTo, setReplyTo] = useState<Comment | null>(null)
  const [replyText, setReplyText] = useState("")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState("")
  const [ratingSummary, setRatingSummary] = useState<RatingSummary>({ total: 0, average: 0, myRating: 0 })
  const [ratingLoading, setRatingLoading] = useState(true)
  const [pendingRating, setPendingRating] = useState(0)
  const [ratingBusy, setRatingBusy] = useState(false)
  const [ratingMessage, setRatingMessage] = useState("")

  const loadComments = useCallback(async () => {
    try {
      const response = await fetch(`/api/book-review?bookId=${encodeURIComponent(bookId)}&t=${Date.now()}`, { cache: "no-store" })
      const result = await response.json()
      if (response.ok) setComments(result.reviews || [])
      else setMessage(result.error || "Unable to load comments.")
    } catch { setMessage("Unable to load comments.") }
    finally {
      setLoading(false)
      if (typeof window !== "undefined" && window.location.hash.startsWith("#comment-")) {
        window.setTimeout(() => document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView({ behavior: "smooth", block: "center" }), 250)
      }
    }
  }, [bookId])

  const loadRatings = useCallback(async () => {
    try {
      const response = await fetch(`/api/book-rating?bookId=${encodeURIComponent(bookId)}&t=${Date.now()}`, { cache: "no-store" })
      const result = await response.json()
      if (response.ok) setRatingSummary({ total: Number(result.total || 0), average: Number(result.average || 0), myRating: Number(result.myRating || 0) })
      else setRatingMessage(result.error || "Unable to load ratings.")
    } catch { setRatingMessage("Unable to load ratings.") }
    finally { setRatingLoading(false) }
  }, [bookId])

  useEffect(() => { void loadComments(); void loadRatings() }, [loadComments, loadRatings])

  const confirmRating = async () => {
    if (!userId || !pendingRating) return
    setRatingBusy(true)
    setRatingMessage("")
    try {
      const response = await fetch("/api/book-rating", {
        method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store",
        body: JSON.stringify({ bookId, rating: pendingRating }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) { setRatingMessage(result.error || "Unable to submit your rating."); return }
      setRatingSummary({ total: Number(result.total || 0), average: Number(result.average || 0), myRating: Number(result.myRating || pendingRating) })
      setPendingRating(0)
      setRatingMessage("Thank you! Your rating has been submitted.")
    } catch { setRatingMessage("Unable to submit your rating. Please try again.") }
    finally { setRatingBusy(false) }
  }

  const clearRating = async () => {
    if (!userId || ratingBusy) return
    setRatingBusy(true)
    setRatingMessage("")
    try {
      const response = await fetch("/api/book-rating", {
        method: "DELETE", headers: { "Content-Type": "application/json" }, cache: "no-store",
        body: JSON.stringify({ bookId }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) { setRatingMessage(result.error || "Unable to clear your rating."); return }
      setRatingSummary({ total: Number(result.total || 0), average: Number(result.average || 0), myRating: 0 })
      setRatingMessage("Your rating has been cleared.")
    } catch { setRatingMessage("Unable to clear your rating. Please try again.") }
    finally { setRatingBusy(false) }
  }

  const submitComment = async (parent?: Comment) => {
    const text = (parent ? replyText : description).trim()
    if (!userId || !text) { setMessage("Please write a comment before submitting."); return }
    setSubmitting(true)
    setMessage("")
    try {
      const response = await fetch("/api/book-review", {
        method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store",
        body: JSON.stringify({ bookId, description: text, parentId: parent?.id }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) { setMessage(result.error || "Unable to submit comment."); return }
      if (parent) { setReplyText(""); setReplyTo(null) } else setDescription("")
      await loadComments()
      setMessage(parent ? "Reply posted." : "Comment posted successfully.")
    } catch { setMessage("Unable to submit comment. Please try again.") }
    finally { setSubmitting(false) }
  }

  const deleteComment = async (comment: Comment) => {
    if (!window.confirm("Delete this comment?")) return
    try {
      const response = await fetch("/api/book-review", {
        method: "DELETE", headers: { "Content-Type": "application/json" }, cache: "no-store",
        body: JSON.stringify({ id: comment.id }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) { setMessage(result.error || "Unable to delete comment."); return }
      setComments(current => current.filter(item => item.id !== comment.id && item.parent_id !== comment.id))
      setMessage("Comment deleted.")
    } catch { setMessage("Unable to delete comment. Please try again.") }
  }

  const renderComment = (comment: Comment, isReply = false): ReactNode => (
    <article id={`comment-${comment.id}`} key={comment.id} className={`rounded-xl border border-indigo-100 bg-white p-3 sm:p-4 ${isReply ? "ml-5 sm:ml-10 mt-2 border-slate-200 bg-slate-50" : ""}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-slate-800">{comment.is_admin || comment.users?.toLowerCase() === "admin" ? "admin" : comment.users || "Reader"}</span>
        {comment.created_at && <time className="text-xs text-slate-400">{new Date(comment.created_at).toLocaleDateString()}</time>}
      </div>
      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{comment.description}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold">
        {userId && (isAdmin || comment.user_id !== userId) && <button type="button" onClick={() => { setReplyTo(comment); setReplyText(""); setMessage("") }} className="inline-flex items-center gap-1 text-indigo-700 hover:text-indigo-900"><MessageCircle size={14}/> Reply</button>}
        {userId && (isAdmin || comment.user_id === userId) && <button type="button" onClick={() => void deleteComment(comment)} className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-800"><Trash2 size={14}/> Delete</button>}
      </div>
      {replyTo?.id === comment.id && <div className="mt-3 space-y-2">
        <textarea value={replyText} onChange={e => setReplyText(e.target.value)} rows={3} maxLength={2000} placeholder="Write your reply..." className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-800 outline-none focus:border-indigo-500"/>
        <div className="flex gap-2"><button type="button" disabled={submitting} onClick={() => void submitComment(comment)} className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60">{submitting ? "Posting..." : "Post reply"}</button><button type="button" onClick={() => setReplyTo(null)} className="rounded-lg border px-3 py-2 text-xs font-semibold text-slate-600">Cancel</button></div>
      </div>}
      {comments.filter(reply => reply.parent_id === comment.id).map(reply => renderComment(reply, true))}
    </article>
  )

  const topLevel = comments.filter(comment => !comment.parent_id)
  return <section className="mt-10 space-y-10">
    <section id="book-rating" className="scroll-mt-24 overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-amber-50 p-5 shadow-sm sm:p-7">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white shadow-sm"><Sparkles size={19}/></span>
        <div><h2 className="text-xl font-extrabold tracking-tight text-violet-950 sm:text-2xl">Rate this book</h2><p className="text-xs font-medium text-violet-700">Your stars help other readers discover wonderful books.</p></div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="flex items-center gap-3">
          <RatingStars value={ratingSummary.average}/>
          <span className="text-lg font-extrabold text-amber-700">{ratingSummary.average.toFixed(1)}</span>
        </div>
        <span className="rounded-full border border-violet-100 bg-white/80 px-3 py-1.5 text-sm font-semibold text-violet-800">{ratingSummary.total} {ratingSummary.total === 1 ? "rating" : "ratings"}</span>
      </div>
      <div className="mt-5 border-t border-violet-100 pt-4">
        {userId ? <>
          <p className="mb-2 text-sm font-bold text-slate-700">{ratingSummary.myRating ? "Your rating" : "Choose your rating"}</p>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1" role="group" aria-label="Choose a star rating">
              {[1,2,3,4,5].map(value => <button key={value} type="button" disabled={ratingBusy || ratingLoading} onClick={() => setPendingRating(value)} aria-label={`Rate ${value} out of 5 stars`} className="rounded-lg p-1 transition duration-150 hover:-translate-y-1 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-fuchsia-400 disabled:opacity-50">
                <Star className={`h-9 w-9 sm:h-10 sm:w-10 ${value <= ratingSummary.myRating ? "fill-amber-400 text-amber-500 drop-shadow-sm" : "fill-white text-slate-300 hover:fill-amber-100 hover:text-amber-400"}`}/>
              </button>)}
            </div>
            {ratingSummary.myRating > 0 && <button type="button" disabled={ratingBusy} onClick={() => void clearRating()} className="rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50">Clear</button>}
          </div>
          {ratingMessage && <p role="status" className="mt-3 text-sm font-medium text-violet-800">{ratingMessage}</p>}
        </> : <p className="text-sm font-medium text-slate-600">Please sign in to submit your rating. Ratings are displayed anonymously.</p>}
        {ratingLoading && <p className="mt-2 text-xs text-slate-400">Loading ratings...</p>}
      </div>
      {pendingRating > 0 && <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]" role="presentation" onClick={() => !ratingBusy && setPendingRating(0)}>
        <div role="dialog" aria-modal="true" aria-labelledby="rating-confirm-title" className="relative w-full max-w-sm rounded-2xl border border-fuchsia-100 bg-white p-6 text-center shadow-2xl" onClick={event => event.stopPropagation()}>
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-fuchsia-100 text-fuchsia-600"><Sparkles size={24}/></div>
          <h3 id="rating-confirm-title" className="text-xl font-extrabold text-violet-950">Submit your rating?</h3>
          <p className="mt-1 text-sm text-slate-500">You selected {pendingRating} out of 5 stars.</p>
          <div className="my-4 flex justify-center gap-1">{[1,2,3,4,5].map(value => <Star key={value} className={`h-7 w-7 ${value <= pendingRating ? "fill-amber-400 text-amber-500" : "text-slate-200"}`}/>)}</div>
          <div className="flex justify-center gap-3"><button type="button" disabled={ratingBusy} onClick={() => setPendingRating(0)} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Cancel</button><button type="button" disabled={ratingBusy} onClick={() => void confirmRating()} className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-6 py-2.5 text-sm font-extrabold text-white shadow-md transition hover:brightness-105 disabled:opacity-60">{ratingBusy ? "Submitting..." : "Yes, submit"}</button></div>
          <button type="button" aria-label="Close" disabled={ratingBusy} onClick={() => setPendingRating(0)} className="absolute right-5 top-5 text-slate-400 hover:text-slate-700"><X size={18}/></button>
        </div>
      </div>}
    </section>

    <section id="book-comments" className="scroll-mt-24">
      <div className="mb-5"><h2 className="text-2xl font-bold text-slate-800">Comments</h2><p className="mt-1 text-sm text-slate-500">Share your thoughts about this book.</p></div>
      {loading ? <p className="py-4 text-sm text-slate-500">Loading comments...</p> : topLevel.length > 0 ? <div className="mb-8 space-y-3">{topLevel.map(comment => renderComment(comment))}</div> : <p className="mb-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No comments yet. Be the first to comment.</p>}
      {userId ? <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
        <h3 className="mb-3 text-lg font-bold text-slate-800">Write a comment</h3>
        <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Write your comment about this book..." rows={4} maxLength={2000} className="w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"/>
        <button type="button" onClick={() => void submitComment()} disabled={submitting} className="mt-3 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-60">{submitting ? "Posting..." : "Post comment"}</button>
        {message && <p role="status" className="mt-3 text-sm text-slate-600">{message}</p>}
      </div> : <p className="rounded-lg bg-slate-50 p-4 text-slate-600">Please sign in to write a comment.</p>}
    </section>
  </section>
}
