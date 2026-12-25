'use client';

export default function FlipbookPageClient(props: any) {
  const bookId = props?.bookId ?? props?.id ?? props?.book?.id ?? props?.book?.bookId;
  if (!bookId) return null;
  return (
    <iframe
      src={`/flipbook/${bookId}?embed=1`}
      title="Book reader"
      allow="fullscreen"
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', border: 0 }}
    />
  );
}
