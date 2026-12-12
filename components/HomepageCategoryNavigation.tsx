"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { SUPPORTED_BOOK_GENRES } from "@/utils/book-genres"
import { isExcludedBookLanguage, SUPPORTED_BOOK_LANGUAGES } from "@/utils/languages"

type Author = { author_id: string; name: string }

type Props = {
  authors: Author[]
  languages: string[]
}

function makeHref(type: "genre" | "author" | "language", value: string) {
  const params = new URLSearchParams()
  if (type === "genre") params.set("genre", value)
  if (type === "author") params.set("author", value)
  if (type === "language") params.set("lang", value)
  params.set("source", "homepage")
  return "/bookShelf?" + params.toString()
}

export default function HomepageCategoryNavigation({ authors, languages }: Props) {
  const [open, setOpen] = useState<"genre" | "author" | "language" | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleOutside = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(null)
    }
    document.addEventListener("pointerdown", handleOutside)
    return () => document.removeEventListener("pointerdown", handleOutside)
  }, [open])

  const toggle = (name: "genre" | "author" | "language") => {
    setOpen((current) => current === name ? null : name)
  }
  const sortedAuthors = [...authors].sort((a, b) => a.name.localeCompare(b.name))
  const sortedLanguages = Array.from(new Set([...SUPPORTED_BOOK_LANGUAGES, ...languages])).filter((language) => !isExcludedBookLanguage(language)).sort((a, b) => a.localeCompare(b))
  const activeItemsCount = open === "genre" ? SUPPORTED_BOOK_GENRES.length : open === "author" ? Math.max(1, sortedAuthors.length) : sortedLanguages.length
  const revealStyle = (index: number) => ({ "--dropdown-item-delay": `${0.5 * index}s` } as React.CSSProperties)

  return (
    <div ref={menuRef} className="mx-auto mt-3 w-full max-w-3xl px-1 pb-8">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <button type="button" onClick={() => toggle("genre")} aria-expanded={open === "genre"} className="min-h-[42px] rounded-lg border border-blue-600 bg-blue-600 px-2 py-2 text-center font-serif text-[11px] font-black tracking-tight text-white shadow-md shadow-blue-300/40 ring-1 ring-blue-300/50 transition-all hover:bg-blue-700 active:scale-95 sm:text-sm">
          Books by Genre
        </button>
        <button type="button" onClick={() => toggle("author")} aria-expanded={open === "author"} className="min-h-[42px] rounded-lg border border-blue-600 bg-blue-600 px-2 py-2 text-center text-[11px] font-extrabold not-italic text-white shadow-md shadow-blue-300/40 ring-1 ring-blue-300/50 transition-all hover:bg-blue-700 active:scale-95 sm:text-sm">
          Books by Authors
        </button>
        <button type="button" onClick={() => toggle("language")} aria-expanded={open === "language"} className="min-h-[42px] rounded-lg border border-blue-600 bg-blue-600 px-2 py-2 text-center font-serif text-[11px] font-black tracking-tight text-white shadow-md shadow-blue-300/40 ring-1 ring-blue-300/50 transition-all hover:bg-blue-700 active:scale-95 sm:text-sm language-bob">
          Choose Your Language
        </button>
      </div>

      {open && (
        <div className="category-dropdown-panel mt-2 rounded-2xl border p-2 shadow-xl">
          {open === "genre" && SUPPORTED_BOOK_GENRES.map((genre) => (
            <Link key={genre} onClick={() => setOpen(null)} href={makeHref("genre", genre)} style={revealStyle(SUPPORTED_BOOK_GENRES.indexOf(genre))} className="category-dropdown-item mb-1 block rounded-lg border border-transparent px-4 py-2.5 text-sm font-semibold tracking-wide transition-all hover:shadow-sm">
              {genre}
            </Link>
          ))}
          {open === "author" && (authors.length > 0 ? sortedAuthors.map((author) => (
            <Link key={author.author_id} onClick={() => setOpen(null)} href={makeHref("author", author.author_id)} style={revealStyle(sortedAuthors.findIndex((item) => item.author_id === author.author_id))} className="category-dropdown-item block rounded-lg px-4 py-2.5 text-sm font-semibold tracking-wide transition-colors">
              {author.name}
            </Link>
          )) : <p className="category-dropdown-item px-4 py-3 text-sm font-semibold">No authors available yet.</p>)}
          {open === "language" && sortedLanguages.map((language) => (
            <Link key={language} onClick={() => setOpen(null)} href={makeHref("language", language)} style={revealStyle(sortedLanguages.indexOf(language))} className="category-dropdown-item block rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors">
              {language}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}