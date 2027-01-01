"use client";

import { useEffect, useRef } from "react";

const LANGUAGES = [
  { name: "Bengali", flag: "🇧🇩", from: "#fbbf24", to: "#d97706" },
  { name: "English", flag: "🇬🇧", from: "#60a5fa", to: "#1d4ed8" },
  { name: "French", flag: "🇫🇷", from: "#818cf8", to: "#4338ca" },
  { name: "German", flag: "🇩🇪", from: "#94a3b8", to: "#1e293b" },
  { name: "Hindi", flag: "🇮🇳", from: "#fb923c", to: "#c2410c" },
  { name: "Indonesian", flag: "🇮🇩", from: "#f87171", to: "#b91c1c" },
  { name: "Italian", flag: "🇮🇹", from: "#4ade80", to: "#15803d" },
  { name: "Japanese", flag: "🇯🇵", from: "#fb7185", to: "#be123c" },
  { name: "Portuguese", flag: "🇵🇹", from: "#2dd4bf", to: "#0f766e" },
  { name: "Spanish", flag: "🇪🇸", from: "#facc15", to: "#a16207" },
];

export default function LanguageBalls() {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const nodes = Array.from(grid.querySelectorAll< HTMLAnchorElement >("[data-language-ball]"));
    if (!nodes.length) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const balls = nodes.map((el) => {
      const size = el.offsetWidth || 62;
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.45 + Math.random() * 0.45;
      return {
        el,
        size,
        x: Math.random() * Math.max(1, grid.clientWidth - size),
        y: Math.random() * Math.max(1, grid.clientHeight - size),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
      };
    });
    const place = () => {
      const width = grid.clientWidth;
      const height = grid.clientHeight;
      balls.forEach((ball) => {
        ball.x = Math.min(ball.x, Math.max(0, width - ball.size));
        ball.y = Math.min(ball.y, Math.max(0, height - ball.size));
        ball.el.style.transform = `translate3d(${ball.x}px,${ball.y}px,0)`;
      });
    };
    place();
    if (reduced) return;
    let frame = 0;
    let previous = 0;
    const tick = (time: number) => {
      const delta = previous ? Math.min(2, (time - previous) / 16.67) : 1;
      previous = time;
      const maxX = Math.max(0, grid.clientWidth);
      const maxY = Math.max(0, grid.clientHeight);
      balls.forEach((ball) => {
        const right = Math.max(0, maxX - ball.size);
        const bottom = Math.max(0, maxY - ball.size);
        ball.x += ball.vx * delta;
        ball.y += ball.vy * delta;
        if (ball.x <= 0 || ball.x >= right) {
          ball.x = Math.max(0, Math.min(right, ball.x));
          ball.vx *= -1;
        }
        if (ball.y <= 0 || ball.y >= bottom) {
          ball.y = Math.max(0, Math.min(bottom, ball.y));
          ball.vy *= -1;
        }
        ball.el.style.transform = `translate3d(${ball.x.toFixed(1)}px,${ball.y.toFixed(1)}px,0)`;
      });
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    const onResize = () => place();
    window.addEventListener("resize", onResize);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-50 px-3 py-8 sm:py-9" aria-labelledby="language-balls-title">
      <div className="mx-auto max-w-6xl">
        <h2 id="language-balls-title" className="bg-gradient-to-r from-amber-700 via-rose-700 to-blue-700 bg-clip-text text-center text-2xl font-black tracking-tight text-transparent sm:text-4xl">
          Books in Your Language
        </h2>
        <p className="mx-auto mb-4 mt-2 max-w-2xl text-center text-sm font-semibold leading-relaxed text-violet-900 sm:text-lg">
          Ten languages, one shelf. Tap a ball to see every book we publish in it.
        </p>
        <div ref={gridRef} className="relative mx-auto h-[340px] max-w-5xl rounded-2xl bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,.08),transparent_70%)] sm:h-[300px]">
          {LANGUAGES.map((language) => (
            <a
              key={language.name}
              data-language-ball
              href={`/bookShelf?lang=${encodeURIComponent(language.name)}&source=homepage`}
              aria-label={`Books in ${language.name}`}
              className="absolute left-0 top-0 flex h-[62px] w-[62px] flex-col items-center justify-center gap-1 rounded-full text-center text-white shadow-[0_10px_18px_-8px_rgba(15,23,42,.55),inset_0_-7px_14px_rgba(0,0,0,.22),inset_0_7px_14px_rgba(255,255,255,.28)] transition-shadow active:shadow-xl sm:h-[74px] sm:w-[74px]"
              style={{ background: `radial-gradient(circle at 32% 26%, ${language.from} 0%, ${language.to} 78%)`, willChange: "transform" }}
            >
              <span aria-hidden="true" className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-white/95 text-[11px] shadow sm:h-[26px] sm:w-[26px] sm:text-[13px]">{language.flag}</span>
              <span className="max-w-full break-words px-1 text-[8.5px] font-extrabold leading-tight text-white [text-shadow:0_1px_2px_rgba(0,0,0,.3)] sm:text-[9.5px]">{language.name}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
