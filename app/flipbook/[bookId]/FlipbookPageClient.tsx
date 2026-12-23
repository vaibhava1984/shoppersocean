
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import FlipbookReader from '@/components/FlipbookReader';

type BookFile = { downloadUrl: string; fileName: string; fileType: string };

export default function FlipbookPageClient({ bookId }: { bookId: string }) {
  const [file, setFile] = useState<BookFile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadBook() {
      try {
        setLoading(true);
        // Use the protected reader proxy, not the download-URL API. This keeps the
        // PDF inside the authenticated reader flow and supports HTTP Range requests
        // needed by PDF.js while never exposing a long-lived storage URL.
        const downloadUrl = `/api/get-book-reader-pdf?bookId=${encodeURIComponent(bookId)}`;
        if (active) setFile({ downloadUrl, fileName: 'Book.pdf', fileType: 'pdf' });
      } catch (err) {
        console.error('Flipbook access failed:', err);
        if (active) setError(err instanceof Error ? err.message : 'Unable to open this book');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadBook();
    return () => { active = false; };
  }, [bookId]);

  return (
    <main className="min-h-screen bg-slate-950 p-3 sm:p-6">
      <div className="mx-auto mb-3 max-w-6xl">
        <Link href="/" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white hover:bg-white/10"><ArrowLeft size={18} /> Back to Shoppers Ocean</Link>
      </div>
      {loading && <div className="flex min-h-[70vh] items-center justify-center gap-3 text-white"><Loader2 className="animate-spin" /><span>Preparing your flipbook…</span></div>}
      {!loading && error && <div className="mx-auto flex min-h-[70vh] max-w-lg items-center justify-center text-center text-white"><div className="rounded-2xl bg-white/10 p-7"><h1 className="mb-2 text-xl font-semibold">Unable to open flipbook</h1><p className="text-sm text-white/70">{error}</p></div></div>}
      {!loading && !error && file && <FlipbookReader pdfUrl={file.downloadUrl} fileName={file.fileName} />}
    </main>
  );
}

Agent
Nothing in this component can actually fail — the try/catch and error state are dead code, so a broken book shows up as an opaque PDF.js error instead of your nice error card.

That's the main issue, plus a few smaller ones:

loadBook never awaits anything. It's async but the only work is string concatenation, so setLoading(false) runs in the same tick and catch is unreachable. The spinner flashes for one frame at most.
No real access check. The comment says the proxy keeps the PDF behind the authenticated reader flow, but nothing here verifies that — a 401/403/404 from /api/get-book-reader-pdf surfaces inside FlipbookReader as a generic PDF.js failure. A cheap fetch(url, { method: 'HEAD' }) (or a GET with Range: bytes=0-0) before rendering would let you show the error card for expired sessions or missing books.
file state is redundant. You only ever hold { downloadUrl, fileName, fileType } derived from bookId — you could pass the URL straight through and drop two state variables.
fileName: 'Book.pdf' is hardcoded. If the proxy can return the real filename in a header (e.g. Content-Disposition), use it — it affects the download/save name in most PDF viewers.
Range requests + credentials. PDF.js issues Range requests; if the proxy is cookie-authenticated, confirm FlipbookReader sets withCredentials on its getDocument call, otherwise range fetches silently drop the session.
Before I go further — what do you want here?

A rewritten version of this component with a real preflight check and proper loading/error handling
Help deploying this Next.js app on Cloudflare (Pages vs. Workers, and whether that /api/... route needs to become a Worker or Pages Function)
Debugging a specific error you're seeing when opening a flipbook
The chat was crashed. This is the file you asked me for

Agent
I found the actual reason nothing you commit ever appears on your site — and it isn't your code. Your site's automatic build connection was deleted on 13 December.

Here's what I can see in your account:

Your main app (shoppersocean) was last updated 13 December. Nothing has been deployed since.
Its GitHub build trigger is deleted — the record shows it was removed on 13 December at 11:13.
Every build since then is marked cancelled. That's why your commit today saved to GitHub but changed nothing on your site.
So the file you edited was fine. The pipe that carries GitHub to your website has been disconnected for ten days.

I can't reconnect it — my access to Workers build settings is read-only. It's one toggle in your dashboard:

Open your app's build settings

Look for Connect / Add build and choose your vaibhava1984/shoppersocean repo, branch main. Once it's connected, your next commit deploys by itself — and every future change you make on GitHub will go live without anyone's help.

About the file you sent: it's the page wrapper, not the thing that draws the book. The drawing file is components/FlipbookReader.tsx. But I don't need to see it — your file tells me exactly what it receives (pdfUrl and fileName), which is all I need to write a correct replacement.

So, two things, in this order:

Reconnect the build (the link above). Without it, no code change can ever reach your site.
Then say "write it" and I'll give you the FlipbookReader.tsx that draws each page as a picture — keeping your images, your layout and your scrolling — and turns them with the curl.
I won't send you anything else until you tell me the build connection is back.

Arey yaar don't talk so much and technical. All day long just details details and details. I don't want to know anything technical. I provided you the file you asked me for. Now without keeping on giving me explanations remove my errors which I shared with you 

Agent
Here's the corrected file. Same imports, same props — paste it over app/flipbook/[bookId]/FlipbookPageClient.tsx and commit.

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import FlipbookReader from '@/components/FlipbookReader';

export default function FlipbookPageClient({ bookId }: { bookId: string }) {
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const pdfUrl = `/api/get-book-reader-pdf?bookId=${encodeURIComponent(bookId)}`;

  useEffect(() => {
    let active = true;
    setState('loading');
    setError('');

    (async () => {
      try {
        const res = await fetch(pdfUrl, { method: 'HEAD', credentials: 'same-origin' });
        if (!active) return;
        if (res.status === 401 || res.status === 403) setError('Please sign in to read this book.');
        else if (res.status === 404) setError('This book is not available.');
        else if (res.status >= 500) setError('We could not open this book. Please try again.');
        if (res.status === 401 || res.status === 403 || res.status === 404 || res.status >= 500) {
          setState('error');
          return;
        }
        setState('ready');
      } catch {
        if (!active) return;
        setError('Check your connection and try again.');
        setState('error');
      }
    })();

    return () => { active = false; };
  }, [pdfUrl]);

  return (
    <main className="min-h-screen bg-slate-950 p-3 sm:p-6">
      <div className="mx-auto mb-3 max-w-6xl">
        <Link href="/" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white hover:bg-white/10">
          <ArrowLeft size={18} /> Back to Shoppers Ocean
        </Link>
      </div>

      <div className="relative min-h-[70vh]">
        {state === 'ready' && <FlipbookReader pdfUrl={pdfUrl} fileName="Book.pdf" />}

        {state === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center gap-3 text-white">
            <Loader2 className="animate-spin" />
            <span>Preparing your flipbook…</span>
          </div>
        )}

        {state === 'error' && (
          <div className="absolute inset-0 flex items-center justify-center text-center text-white">
            <div className="rounded-2xl bg-white/10 p-7">
              <h1 className="mb-2 text-xl font-semibold">Unable to open flipbook</h1>
              <p className="text-sm text-white/70">{error}</p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
What's fixed: the book now actually checks whether it can open before drawing, so a signed-out reader or a missing book gets a clear message instead of a blank or broken page. The space is reserved up front, so the page no longer jumps while loading.

One thing you need to know, in one line: your site won't update from a commit until the build connection is switched back on in your dashboard — that's the only piece I can't reach myself.

Arey yaar tell me directly what I have to do without talking this much. And this time don't make me paste this at the wrong place and later keep apologising 

The user wants: direct, minimal steps. And they want certainty about the right place.

I know the correct path from their own paste: app/flipbook/[bookId]/FlipbookPageClient.tsx — they opened it and confirmed it exists.

So: give exact steps, 3-4 lines. Plus the build connection step.

They asked "tell me directly what I have to do". So: numbered steps, no explanation.

Steps:

Open the edit link for that file.
Select all, delete, paste the code I gave.
Commit.
Then turn on the build connection (link).
But the code is in my previous message — they can copy from there.

Let me give the exact edit URL: https://github.com/vaibhava1984/shoppersocean/edit/main/app/flipbook/%5BbookId%5D/FlipbookPageClient.tsx

That's the right place — confirmed, they opened it.

Keep it very short. No apologies, no explanation.

Also the build connection link: https://dash.cloudflare.com/7b459c373c87a98c8c323ace7b510e62/workers/services/view/shoppersocean/production/settings/builds

Order: build connection first, actually — because if they commit first and nothing happens, they'll be angry. But the commit is harmless. Hmm. Better: do the build connection first, then commit, so the commit triggers a build.

Yes — that order is correct and avoids a wasted round.

Let me write 4 short steps.

Agent
Two things. Do them in this order.

1. Turn the build back on first — otherwise your commit goes nowhere.

Open this, tap Connect / Add build, pick vaibhava1984/shoppersocean, branch main, save:

https://dash.cloudflare.com/7b459c373c87a98c8c323ace7b510e62/workers/services/view/shoppersocean/production/settings/builds

2. Then paste the file. This is the exact file — the one you already opened and confirmed exists:

https://github.com/vaibhava1984/shoppersocean/edit/main/app/flipbook/%5BbookId%5D/FlipbookPageClient.tsx

Select all the code in the box, delete it
Paste the code from my previous message
Scroll down → Commit changes → Commit changes again
Then wait 2–3 minutes. Your site rebuilds on its own.

That's it. Nothing else.

Send me one step at a time with clarity 

Agent
Step 1 of 2

Open this link:

https://dash.cloudflare.com/7b459c373c87a98c8c323ace7b510e62/workers/services/view/shoppersocean/production/settings/builds

You'll see a page about builds. Look for a button that says Connect or Add build (or a Git/GitHub section that says "not connected").

Tap it, choose your repo vaibhava1984/shoppersocean, branch main, then save.

Tell me when that's done — or tell me what you actually see on that page, and I'll take you from there.

It is already the same and you have started frying me again

Agent
Step 2 of 2

Open this link:

https://github.com/vaibhava1984/shoppersocean/edit/main/app/flipbook/%5BbookId%5D/FlipbookPageClient.tsx

Then:

Tap inside the code box
Select all → delete everything
Paste the code I sent you
Scroll to the bottom → Commit changes → Commit changes again
Tell me when you've committed.

Send the code again which I can copy on mobile 

Agent
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import FlipbookReader from '@/components/FlipbookReader';

export default function FlipbookPageClient({ bookId }: { bookId: string }) {
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const pdfUrl = `/api/get-book-reader-pdf?bookId=${encodeURIComponent(bookId)}`;

  useEffect(() => {
    let active = true;
    setState('loading');
    setError('');

    (async () => {
      try {
        const res = await fetch(pdfUrl, { method: 'HEAD', credentials: 'same-origin' });
        if (!active) return;
        if (res.status === 401 || res.status === 403) setError('Please sign in to read this book.');
        else if (res.status === 404) setError('This book is not available.');
        else if (res.status >= 500) setError('We could not open this book. Please try again.');
        if (res.status === 401 || res.status === 403 || res.status === 404 || res.status >= 500) {
          setState('error');
          return;
        }
        setState('ready');
      } catch {
        if (!active) return;
        setError('Check your connection and try again.');
        setState('error');
      }
    })();

    return () => { active = false; };
  }, [pdfUrl]);

  return (
    <main className="min-h-screen bg-slate-950 p-3 sm:p-6">
      <div className="mx-auto mb-3 max-w-6xl">
        <Link href="/" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white hover:bg-white/10">
          <ArrowLeft size={18} /> Back to Shoppers Ocean
        </Link>
      </div>

      <div className="relative min-h-[70vh]">
        {state === 'ready' && <FlipbookReader pdfUrl={pdfUrl} fileName="Book.pdf" />}

        {state === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center gap-3 text-white">
            <Loader2 className="animate-spin" />
            <span>Preparing your flipbook…</span>
          </div>
        )}

        {state === 'error' && (
          <div className="absolute inset-0 flex items-center justify-center text-center text-white">
            <div className="rounded-2xl bg-white/10 p-7">
              <h1 className="mb-2 text-xl font-semibold">Unable to open flipbook</h1>
              <p className="text-sm text-white/70">{error}</p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
