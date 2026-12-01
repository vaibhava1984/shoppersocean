"use client";

export default function BackButton() {
  return (
    <button
      type="button"
      onClick={() => window.history.back()}
      className="mb-5 inline-flex items-center rounded-lg border border-blue-100 bg-white px-3 py-2 text-sm font-semibold not-italic text-blue-700 shadow-sm hover:bg-blue-50"
    >
      ← Back
    </button>
  );
}
