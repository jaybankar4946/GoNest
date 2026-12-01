'use client';

import Link from 'next/link';
import { useAuth } from '@/components/layout/AuthProvider';
import { track, type TrackName } from '@/lib/track';

export function AuthRequiredPrompt({ nextPath, title = 'Sign in to continue', description = 'Create a free GoNest account or sign in to contact the property professional and manage your requests.' }: { nextPath: string; title?: string; description?: string }) {
  const authUrl = `/auth?mode=signup&next=${encodeURIComponent(nextPath)}`;
  return (
    <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
      <h3 className="text-base font-extrabold text-slate-950">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={authUrl} className="inline-flex items-center justify-center rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white hover:bg-blue-800">Sign in / Create account</Link>
        <Link href={`/auth?next=${encodeURIComponent(nextPath)}`} className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Already have an account?</Link>
      </div>
      <p className="mt-3 text-xs text-slate-500">Your property search stays public. An account is only required when you contact someone or request a visit.</p>
    </div>
  );
}

export function AuthRequiredLink({ href, nextPath, children, className, style, target, rel, event, listingId }: {
  href: string; nextPath: string; children: React.ReactNode; className?: string; style?: React.CSSProperties;
  target?: string; rel?: string; event?: TrackName; listingId?: string;
}) {
  const { user, loading } = useAuth();
  if (loading) return <span aria-disabled="true" className={className} style={{ ...style, opacity: 0.55, cursor: 'wait' }}>Loading…</span>;
  if (!user) return <Link href={`/auth?mode=signup&next=${encodeURIComponent(nextPath)}`} className={className} style={style}>{children}</Link>;
  return <a href={href} target={target} rel={rel} className={className} style={style} onClick={() => { if (event && listingId) track(event, listingId); }}>{children}</a>;
}
