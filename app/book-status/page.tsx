"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

type SubmissionStatus = {
  status: "available" | "pending" | "rejected" | "cooldown" | "not_author" | string;
  submittedAt?: string;
  cooldownUntil?: string;
  error?: string;
};

function formatDate(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export default function BookStatusPage() {
  const [data, setData] = useState<SubmissionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/author-book-submission", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      const result = await response.json();
      if (!response.ok) {
        setData(null);
        setError(response.status === 401
          ? "Please sign in to view your book submission status."
          : result?.error || "Unable to load your book status. Please try again.");
        return;
      }
      setData(result);
    } catch {
      setData(null);
      setError("Unable to connect to the book status service. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadStatus(); }, [loadStatus]);

  const statusView = (() => {
    if (!data) return null;
    switch (data.status) {
      case "pending":
        return {
          title: "Your book is under review",
          message: "We have received your manuscript and cover page. The review team is currently considering your submission. You will be notified by email when a decision has been made.",
          tone: "border-amber-200 bg-amber-50 text-amber-900",
          detail: data.submittedAt ? "Submitted: " + formatDate(data.submittedAt) : "",
        };
      case "rejected":
        return {
          title: "Your previous submission was not approved",
          message: "Please review the Author Policies before preparing another submission. You can submit another book after the 24-hour waiting period.",
          tone: "border-rose-200 bg-rose-50 text-rose-900",
          detail: data.cooldownUntil ? "You may submit again after: " + formatDate(data.cooldownUntil) : "",
        };
      case "cooldown":
        return {
          title: "Submission waiting period",
          message: "Your previous submission has been processed. The 24-hour interval between submissions has not yet passed.",
          tone: "border-blue-200 bg-blue-50 text-blue-900",
          detail: data.cooldownUntil ? "You may submit another book after: " + formatDate(data.cooldownUntil) : "",
        };
      case "available":
        return {
          title: "You can submit a book",
          message: "Your author account is eligible to submit a manuscript. Please ensure your DOCX file and cover image meet the submission requirements.",
          tone: "border-emerald-200 bg-emerald-50 text-emerald-900",
          detail: "",
        };
      case "not_author":
        return {
          title: "Author registration required",
          message: "Book submissions are available to registered Shoppers Ocean authors. Complete the author registration process to submit your manuscript.",
          tone: "border-slate-200 bg-slate-50 text-slate-800",
          detail: "",
        };
      default:
        return {
          title: "Book status unavailable",
          message: "We could not identify the current status of your submission. Please refresh this page or try again later.",
          tone: "border-slate-200 bg-slate-50 text-slate-800",
          detail: "",
        };
    }
  })();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header />
      <main className="flex-1 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Shoppers Ocean · Author Services</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Book Submission Status</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">Check the latest status of your submitted manuscript.</p>

            {loading ? (
              <div role="status" className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600">Checking your submission status…</div>
            ) : error ? (
              <div role="alert" className="mt-8 rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
                {error}
                {error.toLowerCase().includes("sign in") && <div className="mt-4"><Link href="/" className="font-semibold underline underline-offset-2">Go to homepage to sign in</Link></div>}
              </div>
            ) : statusView ? (
              <section aria-live="polite" className={`mt-8 rounded-xl border p-5 sm:p-6 ${statusView.tone}`}>
                <h2 className="text-xl font-bold">{statusView.title}</h2>
                <p className="mt-3 text-sm leading-6">{statusView.message}</p>
                {statusView.detail && <p className="mt-4 border-t border-current/15 pt-3 text-sm font-semibold">{statusView.detail}</p>}
              </section>
            ) : null}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={() => void loadStatus()} disabled={loading} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60">
                {loading ? "Refreshing…" : "Refresh status"}
              </button>
              <Link href="/create-your-flipbook" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Create Your Flipbook
              </Link>
              <Link href="/author-policies" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Author Policies
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
