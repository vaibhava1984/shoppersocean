import { ImageResponse } from "next/og";
import { createElement } from "react";

export const runtime = "edge";
export const dynamic = "force-dynamic";

const size = { width: 1200, height: 630 };

const pageLabels: Record<string, { title: string; subtitle: string; accent: string }> = {
  home: { title: "Shoppers Ocean", subtitle: "Read · Learn · Play · Explore", accent: "#0891b2" },
  about: { title: "About Shoppers Ocean", subtitle: "A world of reading, learning and entertainment", accent: "#0891b2" },
  books: { title: "Explore Digital Books", subtitle: "Discover books in multiple languages", accent: "#2563eb" },
  bookshelf: { title: "Flipbook Library", subtitle: "Find your next story on Shoppers Ocean", accent: "#2563eb" },
  children: { title: "Books for Children", subtitle: "Stories and reading adventures for young readers", accent: "#7c3aed" },
  entertainment: { title: "Entertainment", subtitle: "Games, quizzes, riddles and brain challenges", accent: "#0891b2" },
  games: { title: "Classic Games", subtitle: "Play classic games on Shoppers Ocean", accent: "#e11d48" },
  learning: { title: "Learning Academy", subtitle: "Build knowledge and strengthen your English skills", accent: "#059669" },
  quizzes: { title: "Quiz World", subtitle: "Trivia, quizzes and brain teasers", accent: "#7c3aed" },
  services: { title: "Our Services", subtitle: "Flipbooks, publishing, games and learning", accent: "#2563eb" },
  contact: { title: "Contact Shoppers Ocean", subtitle: "We are here to help", accent: "#0891b2" },
  authors: { title: "Create Your Flipbook", subtitle: "Share your work with readers around the world", accent: "#7c3aed" },
  policies: { title: "Author Policies", subtitle: "Information and guidelines for Shoppers Ocean authors", accent: "#2563eb" },
  privacy: { title: "Privacy Policy", subtitle: "Your privacy matters to us", accent: "#059669" },
  terms: { title: "Terms and Conditions", subtitle: "Terms for using Shoppers Ocean", accent: "#2563eb" },
  "read-ebooks": { title: "Read E-books", subtitle: "Enjoy your digital reading experience", accent: "#2563eb" },
  subscribe: { title: "Subscribe to Shoppers Ocean", subtitle: "Explore plans for games and learning", accent: "#7c3aed" },
};

function readableTitle(slug: string) {
  return slug
    .split(/--|[-_]/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
    .slice(0, 72) || "Shoppers Ocean";
}

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug: rawSlug } = await context.params;
  const slug = String(rawSlug || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 100);
  const page = pageLabels[slug] ?? {
    title: readableTitle(slug),
    subtitle: "Discover more on Shoppers Ocean",
    accent: "#0891b2",
  };

  const preview = createElement(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 66,
        color: "white",
        background: `linear-gradient(125deg, #0f172a 0%, #164e63 58%, ${page.accent} 140%)`,
        fontFamily: "Arial, sans-serif",
      },
    },
    createElement("div", { style: { display: "flex", alignItems: "center", gap: 18, fontSize: 28, fontWeight: 700, color: "#cffafe" } },
      createElement("div", { style: { width: 18, height: 18, borderRadius: 99, background: page.accent } }),
      "SHOPPERS OCEAN",
    ),
    createElement("div", { style: { display: "flex", flexDirection: "column", gap: 22, maxWidth: 1000 } },
      createElement("div", { style: { fontSize: 66, lineHeight: 1.08, fontWeight: 800, letterSpacing: -2 } }, page.title),
      createElement("div", { style: { fontSize: 30, lineHeight: 1.35, color: "#e2e8f0" } }, page.subtitle),
    ),
    createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 22, color: "#cffafe" } },
      createElement("span", null, "Read · Learn · Play · Explore"),
      createElement("span", null, "shoppersocean.com"),
    ),
  );

  return new ImageResponse(preview, {
    ...size,
    headers: { "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" },
  });
}
