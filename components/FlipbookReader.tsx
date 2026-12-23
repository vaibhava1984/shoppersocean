'use client';
export default function FlipbookReader(p: any) {
  let s = JSON.stringify(p || {});
  if (typeof window !== 'undefined') s += window.location.pathname + window.location.search;
  const m = s.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
  return <iframe src={`/flipbook/${m ? m[0] : ''}?embed=1`} allow="autoplay" style={{ width: '100%', height: '100%', border: 0, display: 'block', background: '#fff' }} />;
}
