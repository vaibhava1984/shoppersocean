'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Props = { bookId: string; title: string; onShareBook?: () => void };

export default function BookFlipbook({ bookId, title, onShareBook }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [opened, setOpened] = useState(false);
  const [readerUrl, setReaderUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const closeReader = useCallback(() => {
    setOpened(false);
    setReaderUrl('');
    setError('');
    setLoading(false);
    try {
      if (localStorage.getItem('shoppers-ocean-active-flipbook') === String(bookId)) {
        localStorage.removeItem('shoppers-ocean-active-flipbook');
      }
    } catch {}
  }, [bookId]);

  const openReader = useCallback(async () => {
    if (loading) return;

    // Preserve the existing desktop flow: open the book details page first,
    // then automatically launch the reader there.
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    const pathParts = window.location.pathname.split('/').filter(Boolean);
    const currentRouteBookId = pathParts[0] === 'book'
      ? decodeURIComponent(pathParts[1] || '')
      : '';
    const isBookDetailPage = currentRouteBookId === String(bookId);

    if (isDesktop && !isBookDetailPage) {
      window.location.href = `/book/${encodeURIComponent(bookId)}?read=1`;
      return;
    }

    try {
      localStorage.setItem('shoppers-ocean-active-flipbook', String(bookId));
      window.dispatchEvent(new CustomEvent('shoppers-ocean-open-flipbook', {
        detail: { bookId: String(bookId) },
      }));
    } catch {}

    setOpened(true);
    setLoading(true);
    setError('');
    setReaderUrl('');

    try {
      const response = await fetch('/api/get-book-reader', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({ bookId }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.toLowerCase().includes('application/json')) {
        throw new Error(
          response.status === 401 || response.status === 403
            ? 'Please sign in again to read this book.'
            : 'The book service temporarily returned an invalid response. Please try again.',
        );
      }

      const data = await response.json();
      if (!response.ok || !data.readerUrl) {
        throw new Error(data.error || 'Unable to open book');
      }

      setReaderUrl(String(data.readerUrl));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load now, please try again.');
    } finally {
      setLoading(false);
    }
  }, [bookId, loading]);

  // Keep the existing one-reader-at-a-time behavior across book cards and tabs.
  useEffect(() => {
    const onAnotherBookOpened = (event: Event) => {
      const otherBookId = (event as CustomEvent<{ bookId?: string }>).detail?.bookId;
      if (otherBookId && otherBookId !== String(bookId)) closeReader();
    };
    const onStorage = (event: StorageEvent) => {
      if (
        event.key === 'shoppers-ocean-active-flipbook' &&
        event.newValue &&
        event.newValue !== String(bookId)
      ) {
        closeReader();
      }
    };

    window.addEventListener('shoppers-ocean-open-flipbook', onAnotherBookOpened);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('shoppers-ocean-open-flipbook', onAnotherBookOpened);
      window.removeEventListener('storage', onStorage);
    };
  }, [bookId, closeReader]);

  // The isolated reader is embedded with ?embed=1 and asks its parent to close.
  useEffect(() => {
    const onReaderMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.data?.type === 'so-close-reader') closeReader();
    };

    window.addEventListener('message', onReaderMessage);
    return () => window.removeEventListener('message', onReaderMessage);
  }, [closeReader]);

  const openReaderRef = useRef(openReader);
  useEffect(() => {
    openReaderRef.current = openReader;
  }, [openReader]);

  // Preserve the existing desktop book-card behavior for ?read=1.
  // Run only on mount/book change so closing the reader does not reopen it.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    const pathParts = window.location.pathname.split('/').filter(Boolean);
    const currentRouteBookId = pathParts[0] === 'book'
      ? decodeURIComponent(pathParts[1] || '')
      : '';
    const isDetailReadRequest = currentRouteBookId === String(bookId)
      && new URLSearchParams(window.location.search).get('read') === '1';

    if (isDesktop && isDetailReadRequest) {
      void openReaderRef.current();
    }
  }, [bookId]);

  const handleShareBook = () => {
    if (onShareBook) {
      onShareBook();
      return;
    }

    const url = window.location.href;
    const titleText = title || 'Shoppers Ocean';
    const text = `Check out "${titleText}" on Shoppers Ocean. ${url}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      void navigator.share({ title: titleText, text, url }).catch(() => {});
    } else {
      window.prompt('Copy this book link to share:', url);
    }
  };

  const readerQuery = new URLSearchParams({
    bookId: String(bookId),
    title: String(title || 'Shoppers Ocean'),
    pdfUrl: readerUrl,
    embed: '1',
  });
  const readerSrc = readerUrl
    ? `/shoppers-ocean-book-reader.html?${readerQuery.toString()}`
    : '';

  if (!opened) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border bg-slate-50 p-4 sm:p-6">
        <div className="flex w-full max-w-xl flex-col items-stretch gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-[42px] w-full whitespace-normal rounded-lg border-blue-700/20 bg-blue-600 px-2 py-2 text-center text-[11px] font-extrabold leading-tight text-white shadow-md hover:bg-blue-700 sm:text-sm"
            onClick={openReader}
            disabled={loading}
          >
            Read as Flipbook
          </Button>
          <Button
            type="button"
            variant="outline"
            className="min-h-[42px] w-full gap-1 whitespace-normal rounded-lg border-blue-700/20 bg-blue-600 px-2 py-2 text-center text-[11px] font-extrabold leading-tight text-white shadow-md hover:bg-blue-700 sm:text-sm"
            onClick={handleShareBook}
          >
            <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            Share Book
          </Button>
        </div>
        {error && <p className="text-sm text-slate-600">{error}</p>}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[320px] w-full items-center justify-center rounded-xl bg-slate-100">
        <Loader2 className="mr-2 animate-spin" />
        Opening your book…
      </div>
    );
  }

  if (error && !readerUrl) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
        <p className="font-semibold">{error}</p>
        <div className="mt-4 flex gap-2">
          <Button onClick={openReader}>Try again</Button>
          <Button variant="outline" onClick={closeReader}>Close</Button>
        </div>
      </div>
    );
  }

  const isBookDetailPage = typeof window !== 'undefined'
    && window.location.pathname.startsWith('/book/');
  const portalToBody = typeof window !== 'undefined'
    && !isBookDetailPage
    && window.matchMedia('(min-width: 768px)').matches
    && window.screen.width >= 768;

  const readerMarkup = (
    <div
      data-flipbook-reader="true"
      className={portalToBody
        ? 'fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-slate-950'
        : 'relative z-10 w-full overflow-hidden rounded-xl bg-slate-950'}
      style={portalToBody
        ? { width: '100vw', height: '100dvh' }
        : { width: '100%', height: 'min(82dvh, 900px)', minHeight: '480px' }}
    >
      <iframe
        ref={iframeRef}
        title={`${title || 'Book'} flipbook reader`}
        src={readerSrc}
        className="block h-full w-full border-0"
        allow="fullscreen"
        allowFullScreen
        onError={() => {
          setReaderUrl('');
          setError('The flipbook reader could not be loaded. Please try again.');
        }}
      />
    </div>
  );

  // Desktop readers escape book-card grids; the book-detail page and mobile
  // layouts retain their existing inline placement.
  return portalToBody ? createPortal(readerMarkup, document.body) : readerMarkup;
}
