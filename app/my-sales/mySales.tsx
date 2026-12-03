import Link from "next/link";
import { getD1 } from "@/utils/cloudflare/d1";

type TimeFrame = "today" | "yesterday" | "last7days" | "thismonth" | "lastmonth" | "tillnow";
type Props = { authorId: string; timeFrame?: TimeFrame };

function getPeriodBounds(timeFrame: TimeFrame) {
  if (timeFrame === "tillnow") return { since: null as string | null, until: null as string | null };

  // Dashboard reporting periods use India Standard Time consistently.
  const now = new Date();
  const istNow = new Date(now.getTime() + 330 * 60 * 1000);
  const year = istNow.getUTCFullYear();
  const month = istNow.getUTCMonth();
  const day = istNow.getUTCDate();
  let start: Date;
  let end: Date;

  if (timeFrame === "today") {
    start = new Date(Date.UTC(year, month, day));
    end = new Date(Date.UTC(year, month, day + 1));
  } else if (timeFrame === "yesterday") {
    start = new Date(Date.UTC(year, month, day - 1));
    end = new Date(Date.UTC(year, month, day));
  } else if (timeFrame === "last7days") {
    start = new Date(Date.UTC(year, month, day - 6));
    end = new Date(Date.UTC(year, month, day + 1));
  } else if (timeFrame === "lastmonth") {
    start = new Date(Date.UTC(year, month - 1, 1));
    end = new Date(Date.UTC(year, month, 1));
  } else {
    start = new Date(Date.UTC(year, month, 1));
    end = new Date(Date.UTC(year, month, day + 1));
  }

  const toUtcIso = (date: Date) => new Date(date.getTime() - 330 * 60 * 1000).toISOString();
  return { since: toUtcIso(start), until: toUtcIso(end) };
}

const periods: Array<[TimeFrame, string]> = [
  ["today", "Today"],
  ["yesterday", "Yesterday"],
  ["last7days", "Last 7 Days"],
  ["thismonth", "This Month"],
  ["lastmonth", "Last Month"],
  ["tillnow", "Till Now"],
];

function inr(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export default async function MySales({ authorId, timeFrame = "thismonth" }: Props) {
  const db = getD1();
  if (!db) throw new Error("Cloudflare D1 is not available");

  const books = (await db
    .prepare("SELECT id, title FROM books WHERE author_id = ? AND COALESCE(is_deleted, 0) = 0 ORDER BY title ASC")
    .bind(authorId)
    .all<{ id: string; title: string }>()
  ).results || [];

  const ids = books.map((book) => book.id);
  const { since, until } = getPeriodBounds(timeFrame);
  let sales: Array<{
    id: string;
    book_id: string;
    title: string;
    amount: number;
    currency: string | null;
    gateway_fee_inr: number | null;
    sale_amount_inr: number | null;
    payment_method: string | null;
    gateway_name: string | null;
    created_at: string;
  }> = [];

  if (ids.length) {
    const placeholders = ids.map(() => "?").join(", ");
    let sql =
      "SELECT p.id, p.book_id, b.title, p.amount, p.currency, p.gateway_fee_inr, " +
      "p.paypal_gross_amount_inr AS sale_amount_inr, p.payment_method, p.gateway_name, " +
      "p.created_at " +
      "FROM payments p " +
      "INNER JOIN orders o ON o.id = p.order_id " +
      "INNER JOIN books b ON b.id = p.book_id " +
      "WHERE p.book_id IN (" + placeholders + ") " +
      "AND b.author_id = ? AND COALESCE(b.is_deleted, 0) = 0 " +
      "AND p.status = 'completed' AND o.status = 'completed'";
    if (since) sql += " AND p.created_at >= ?";
    if (until) sql += " AND p.created_at < ?";
    sql += " ORDER BY p.created_at DESC";

    const args: Array<string> = [...ids, authorId];
    if (since) args.push(since);
    if (until) args.push(until);
    sales = (await db.prepare(sql).bind(...args).all<any>()).results || [];
  }

  const getGrossInr = (sale: typeof sales[number]) => {
    if (sale.sale_amount_inr !== null && sale.sale_amount_inr !== undefined) {
      const storedGross = Number(sale.sale_amount_inr);
      return Number.isFinite(storedGross) ? storedGross : null;
    }
    if (String(sale.currency || "").toUpperCase() === "INR") {
      const amount = Number(sale.amount);
      return Number.isFinite(amount) ? amount : null;
    }
    return null;
  };
  const totalSalesVolume = sales.reduce((sum, sale) => sum + (getGrossInr(sale) ?? 0), 0);
  const totalRoyalty = sales.reduce((sum, sale) => {
    const grossInr = getGrossInr(sale);
    const feeInr = sale.gateway_fee_inr === null || sale.gateway_fee_inr === undefined
      ? null
      : Number(sale.gateway_fee_inr);
    if (grossInr === null || feeInr === null || !Number.isFinite(feeInr)) return sum;
    return sum + Math.max(0, grossInr - feeInr) * 0.75;
  }, 0);

  const selectedLabel = periods.find(([value]) => value === timeFrame)?.[1] || "This Month";

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Sales</h1>
          <p className="mt-1 text-sm text-slate-500">Sales period: {selectedLabel}</p>
        </div>
        <form method="get" className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label htmlFor="timeFrame" className="text-sm font-medium text-slate-700">Sales Period</label>
          <select
            id="timeFrame"
            name="timeFrame"
            defaultValue={timeFrame}
            className="min-w-44 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            {periods.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300">
            Apply
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="min-h-32 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-600">Total Sales Volume</h2>
          <p className="mt-3 text-3xl font-bold text-slate-900">{inr(totalSalesVolume)}</p>
          <p className="mt-1 text-sm text-slate-500">{sales.length} {sales.length === 1 ? "completed sale" : "completed sales"}</p>
        </section>
        <section className="min-h-32 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-600">Total Sales Revenue Earned</h2>
          <p className="mt-3 text-3xl font-bold text-slate-900">{inr(totalRoyalty)}</p>
          <p className="mt-1 text-sm text-slate-500">Your 75% royalty after gateway fees</p>
        </section>
      </div>

      <details className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-semibold text-blue-700 hover:bg-blue-50 [&::-webkit-details-marker]:hidden">
          <span>Sales Details</span>
          <span className="text-sm font-normal text-slate-500">{sales.length} {sales.length === 1 ? "sale" : "sales"} · Tap to view</span>
        </summary>
        <div className="overflow-x-auto border-t border-slate-200">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-3 font-semibold">Book</th>
                <th className="px-5 py-3 font-semibold">Sale Amount</th>
                <th className="px-5 py-3 font-semibold">Gateway Fee</th>
                <th className="px-5 py-3 font-semibold">Your Royalty (75%)</th>
                <th className="px-5 py-3 font-semibold">Payment Method</th>
                <th className="px-5 py-3 font-semibold">Sale Date</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => {
                const grossInr = getGrossInr(sale);
                const feeInr = sale.gateway_fee_inr === null || sale.gateway_fee_inr === undefined
                  ? null
                  : Number(sale.gateway_fee_inr);
                const feeKnown = feeInr !== null && Number.isFinite(feeInr);
                const royalty = feeKnown && grossInr !== null
                  ? Math.max(0, grossInr - feeInr) * 0.75
                  : null;
                return (
                  <tr key={sale.id} className="border-t border-slate-100">
                    <td className="px-5 py-3">
                      <Link className="font-medium text-blue-700 hover:underline" href={"/book/" + sale.book_id}>{sale.title}</Link>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">{grossInr === null ? "Pending conversion" : inr(grossInr)}</td>
                    <td className="whitespace-nowrap px-5 py-3">{feeKnown ? inr(feeInr as number) : "Pending"}</td>
                    <td className="whitespace-nowrap px-5 py-3 font-medium">{royalty === null ? "Pending" : inr(royalty)}</td>
                    <td className="px-5 py-3">{sale.payment_method || sale.gateway_name || sale.currency || "—"}</td>
                    <td className="whitespace-nowrap px-5 py-3">{new Date(sale.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                  </tr>
                );
              })}
              {!sales.length && (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-500">No completed sales for this period.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
