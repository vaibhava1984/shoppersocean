"use client";

import { useMemo, useState } from "react";

type Author = { id: string; name: string };
type Row = {
  paymentId: string;
  authorId: string;
  bookId: string;
  title: string;
  date: string;
  gross: number | null;
  fee: number | null;
};
type Props = { authors: Author[]; rows: Row[]; initialAuthorId: string | null; isAdmin: boolean };

const money = (value: number) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2,
}).format(value);

const dateKey = (date: Date) => {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  return `${p.find(x => x.type === "year")?.value}-${p.find(x => x.type === "month")?.value}-${p.find(x => x.type === "day")?.value}`;
};

export default function RoyaltyStatement({ authors, rows, initialAuthorId, isAdmin }: Props) {
  const today = dateKey(new Date());
  const firstDate = rows.map(r => r.date).filter(Boolean).sort()[0] || today;
  const [authorId, setAuthorId] = useState(initialAuthorId || authors[0]?.id || "");
  const [from, setFrom] = useState(firstDate);
  const [to, setTo] = useState(today);
  const [period, setPeriod] = useState("all");
  const author = authors.find(a => a.id === authorId);
  const applyPeriod = (key: string) => {
    setPeriod(key);
    if (key === "all") { setFrom(firstDate); setTo(today); return; }
    const end = new Date(today + "T00:00:00Z");
    const start = new Date(end);
    if (key === "today") { /* same day */ }
    else if (key === "7") start.setUTCDate(start.getUTCDate() - 6);
    else if (key === "30") start.setUTCDate(start.getUTCDate() - 29);
    else if (key === "month") start.setUTCDate(1);
    else if (key === "last") { start.setUTCDate(1); start.setUTCMonth(start.getUTCMonth() - 1); end.setUTCDate(0); }
    setFrom(dateKey(start)); setTo(dateKey(end));
  };
  const selected = useMemo(() => rows.filter(r => r.authorId === authorId && r.date >= from && r.date <= to), [rows, authorId, from, to]);
  const totals = selected.reduce((a, r) => {
    if (r.gross == null || r.fee == null) { a.pending += 1; return a; }
    a.sales += 1; a.volume += r.gross; a.fees += r.fee; a.net += Math.max(0, r.gross-r.fee); return a;
  }, { sales: 0, volume: 0, fees: 0, net: 0, pending: 0 });
  const royalty = totals.net * 0.75;
  const byBook = new Map<string, { title: string; sales: number; volume: number; fee: number; net: number; royalty: number; pending: number }>();
  for (const r of selected) {
    const item = byBook.get(r.bookId) || { title: r.title, sales: 0, volume: 0, fee: 0, net: 0, royalty: 0, pending: 0 };
    if (r.gross == null || r.fee == null) item.pending += 1;
    else { item.sales += 1; item.volume += r.gross; item.fee += r.fee; item.net += Math.max(0, r.gross-r.fee); item.royalty += Math.max(0, r.gross-r.fee)*0.75; }
    byBook.set(r.bookId, item);
  }
  const books = Array.from(byBook.values()).sort((a,b) => b.volume-a.volume);
  const card = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";
  const label = "text-sm font-bold uppercase tracking-wider text-slate-500";
  const value = "mt-3 text-3xl font-extrabold tracking-tight text-slate-900";
  return (
    <main className="mx-auto max-w-5xl space-y-5 px-4 py-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-3xl font-bold text-slate-900">{author?.name || "Royalty Calculator"}</h1><p className="mt-1 text-slate-500">Royalty statement - {period === "all" ? "All time" : "Selected period"}</p></div>
        {isAdmin ? <span className="rounded-full bg-indigo-100 px-4 py-2 text-xs font-bold tracking-wider text-indigo-800">ADMIN VIEW</span> : null}
      </div>
      <section className={card}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-600">FROM<input type="date" value={from} onChange={e=>{setFrom(e.target.value);setPeriod("custom")}} className="mt-2 block min-h-12 w-full rounded-xl border border-slate-300 px-4 text-base font-medium text-slate-900"/></label>
          <label className="block text-sm font-semibold text-slate-600">TO<input type="date" value={to} onChange={e=>{setTo(e.target.value);setPeriod("custom")}} className="mt-2 block min-h-12 w-full rounded-xl border border-slate-300 px-4 text-base font-medium text-slate-900"/></label>
          {isAdmin ? <label className="block text-sm font-semibold text-slate-600 sm:col-span-2">AUTHOR<select value={authorId} onChange={e=>setAuthorId(e.target.value)} className="mt-2 block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base font-medium text-slate-900">{authors.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label> : null}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {([["today","Today"],["7","7 days"],["30","30 days"],["month","This month"],["last","Last month"],["all","All time"]] as const).map(([key,name])=><button key={key} type="button" onClick={()=>applyPeriod(key)} className={`rounded-full border px-4 py-2.5 text-sm font-semibold ${period===key?"border-blue-600 bg-blue-600 text-white":"border-slate-300 bg-white text-slate-700"}`}>{name}</button>)}
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-2">
        <div className={card}><p className={label}>SALES VOLUME</p><p className={value}>{money(totals.volume)}</p><p className="mt-2 text-sm text-slate-400">{totals.sales} completed sales</p></div>
        <div className={card}><p className={label}>GATEWAY DEDUCTIONS</p><p className={value}>{money(totals.fees)}</p><p className="mt-2 text-sm text-slate-400">Razorpay + PayPal fees</p></div>
        <div className={card}><p className={label}>NET PROCEEDS</p><p className={value}>{money(totals.net)}</p><p className="mt-2 text-sm text-slate-400">After gateway deductions</p></div>
        <div className={`${card} border-blue-200 bg-blue-50/40`}><p className={label}>ROYALTY EARNED</p><p className="mt-3 text-3xl font-extrabold tracking-tight text-blue-700">{money(royalty)}</p><p className="mt-2 text-sm text-slate-400">75% of net proceeds</p></div>
      </section>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><h2 className="font-bold text-slate-900">Sales by book</h2><span className="text-sm text-slate-400">{books.length} titles</span></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-3">Book</th><th className="px-5 py-3">Sales</th><th className="px-5 py-3">Volume</th><th className="px-5 py-3">Gateway fees</th><th className="px-5 py-3">Royalty</th></tr></thead><tbody className="divide-y divide-slate-100">{books.map(b=><tr key={b.title}><td className="px-5 py-4 font-semibold text-blue-700">{b.title}</td><td className="px-5 py-4">{b.sales}</td><td className="whitespace-nowrap px-5 py-4">{money(b.volume)}</td><td className="whitespace-nowrap px-5 py-4">{money(b.fee)}</td><td className="whitespace-nowrap px-5 py-4 font-semibold">{money(b.royalty)}{b.pending? <span className="ml-1 text-xs text-amber-700">+{b.pending} pending</span>:null}</td></tr>)}{!books.length?<tr><td colSpan={5} className="px-5 py-10 text-center text-slate-500">No completed sales for this period.</td></tr>:null}</tbody></table></div>
        <div className="grid grid-cols-2 gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 text-sm font-bold"><span>Total · {totals.sales} sales</span><span className="text-right">{money(totals.volume)}</span></div>
      </section>
      <section className={card}>
        <h2 className="text-lg font-bold text-slate-900">Royalty settlement</h2>
        <p className="mt-1 text-sm text-slate-500">Royalty earned for the selected period, after gateway deductions.</p>
        <div className="mt-4 rounded-xl bg-slate-50 p-4"><p className={label}>ROYALTY EARNED</p><p className="mt-2 text-2xl font-bold text-slate-900">{money(royalty)}</p></div>
        {totals.pending ? <p className="mt-3 text-sm text-amber-700">{totals.pending} sale(s) are awaiting gateway-fee or currency confirmation and are excluded until confirmed.</p> : null}
      </section>
    </main>
  );
}
