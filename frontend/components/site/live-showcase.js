'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import { Apple, ArrowRight, ArrowUpRight, Globe2, Play, Smartphone } from 'lucide-react';
import { LIVE_APPS, PLAY_STORE_DEVELOPER_URL, APP_STORE_DEVELOPER_URL } from '@/lib/data';
import { contentFetcher } from './content-provider';

// "Live now": apps on Google Play / the App Store and live websites.
// Apps = LIVE_APPS (lib/data.js) + any Admin project with a store link. Websites = Admin projects with a website URL.

const hostOf = (url) => {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
};
const storeKey = (url) => {
  try {
    const u = new URL(url);
    return (u.searchParams.get('id') || u.pathname.split('/').filter(Boolean).pop() || url).toLowerCase();
  } catch { return String(url).toLowerCase(); }
};

// An Admin project that shares a store link with a built-in app is combined with it: fields filled in Admin win,
// empty ones (for example the other store's link, the icon) keep the built-in value. Other Admin apps are added after.
const keysOf = (app) => [app.playStoreUrl, app.appStoreUrl].filter(Boolean).map(storeKey);
const filled = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== '' && v != null && !(Array.isArray(v) && !v.length)));
function mergeApps(projects) {
  const extra = [];
  const merged = LIVE_APPS.map((a) => ({ ...a }));
  for (const p of projects.filter((x) => x.playStoreUrl || x.appStoreUrl)) {
    const keys = keysOf(p);
    const i = merged.findIndex((a) => keysOf(a).some((k) => keys.includes(k)));
    if (i >= 0) merged[i] = { ...merged[i], ...filled(p), id: p.id || merged[i].id };
    else extra.push(p);
  }
  return [...merged, ...extra];
}

function AppIcon({ app }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef(null);
  // An icon that failed before React hydrated never fires onError, so check once after mount too.
  useEffect(() => { const img = ref.current; if (img && img.complete && !img.naturalWidth) setFailed(true); }, []);
  if (app.image && !failed) {
    return <img ref={ref} src={app.image} alt={`${app.name} app icon`} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="h-14 w-14 flex-none rounded-2xl border border-border bg-background object-cover" />;
  }
  return <span className="grid h-14 w-14 flex-none place-items-center rounded-2xl border border-border bg-primary/10 text-primary"><Smartphone className="h-6 w-6" /></span>;
}

function StoreButton({ href, icon: StoreIcon, small, big, testId }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" data-testid={testId}
      className="inline-flex items-center gap-2 rounded-xl bg-foreground px-3.5 py-2 text-background transition-opacity hover:opacity-85">
      <StoreIcon className="h-5 w-5" />
      <span className="text-left leading-tight">
        <span className="block text-[10px] uppercase tracking-wide opacity-80">{small}</span>
        <span className="block text-sm font-semibold">{big}</span>
      </span>
    </a>
  );
}

function AppCards({ apps }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {apps.map((a) => (
        <article key={a.id} data-testid={`live-app-${a.id}`} className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card/50 p-5">
          <div className="flex min-w-0 items-center gap-4">
            <AppIcon app={a} />
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-semibold">{a.name}</p>
              <p className="truncate text-sm text-muted-foreground">{a.category || a.client || 'Mobile app'}</p>
            </div>
          </div>
          {a.description && <p className="line-clamp-2 text-sm text-muted-foreground">{a.description}</p>}
          <div className="mt-auto flex flex-wrap gap-2">
            {a.playStoreUrl && <StoreButton href={a.playStoreUrl} icon={Play} small="Get it on" big="Google Play" testId={`live-app-play-${a.id}`} />}
            {a.appStoreUrl && <StoreButton href={a.appStoreUrl} icon={Apple} small="Download on the" big="App Store" testId={`live-app-ios-${a.id}`} />}
          </div>
        </article>
      ))}
    </div>
  );
}

function DeveloperLinks({ apps }) {
  const link = 'inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline';
  return (
    <>
      {apps.some((a) => a.playStoreUrl) && <a href={PLAY_STORE_DEVELOPER_URL} target="_blank" rel="noopener noreferrer" data-testid="play-developer-link" className={link}>All our apps on Google Play <ArrowUpRight className="h-4 w-4" /></a>}
      {apps.some((a) => a.appStoreUrl) && <a href={APP_STORE_DEVELOPER_URL} target="_blank" rel="noopener noreferrer" data-testid="appstore-developer-link" className={link}>All our apps on the App Store <ArrowUpRight className="h-4 w-4" /></a>}
    </>
  );
}

const storesLabel = (apps) => {
  const play = apps.some((a) => a.playStoreUrl);
  const ios = apps.some((a) => a.appStoreUrl);
  return play && ios ? 'Google Play & App Store' : ios ? 'the App Store' : 'Google Play';
};
const HOME_LIMIT = 6;

// Home page: apps only, with links to the full list.
export function LiveAppsHome() {
  const { data } = useSWR('/api/projects', contentFetcher);
  const projects = data?.projects || [];
  const apps = mergeApps(projects);
  const sites = projects.filter((p) => p.url).length;
  if (!apps.length) return null;
  return (
    <section id="apps" data-testid="home-live-apps" className="container mx-auto scroll-mt-32 px-6 py-8 md:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-primary">Live on {storesLabel(apps)}</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">{apps.length} apps by PyTech Digital you can install today.</h2>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <DeveloperLinks apps={apps} />
          {sites > 0 && <Link href="/work#websites" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">{sites} live websites <ArrowRight className="h-4 w-4" /></Link>}
        </div>
      </div>
      <div className="mt-8"><AppCards apps={apps.slice(0, HOME_LIMIT)} /></div>
      {apps.length > HOME_LIMIT && (
        <div className="mt-6 text-center">
          <Link href="/work#apps" data-testid="home-all-apps" className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium transition-colors hover:border-primary/50">
            View all {apps.length} apps <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </section>
  );
}

// Our Work page: apps and websites.
export function LiveShowcase() {
  const { data } = useSWR('/api/projects', contentFetcher);
  const projects = data?.projects || [];
  const apps = mergeApps(projects);
  const sites = projects.filter((p) => p.url);
  const android = apps.filter((p) => p.playStoreUrl).length;
  const ios = apps.filter((p) => p.appStoreUrl).length;
  if (!apps.length && !sites.length) return null;

  return (
    <section id="live" data-testid="live-showcase" className="scroll-mt-32">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase text-primary">Live now</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">Install our apps. Open our websites.</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">Real products we have built and launched. Tap any app to install it, or open a website to try it yourself.</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          {android > 0 && <a href="#apps" className="rounded-full border border-border bg-card px-4 py-2 font-medium hover:border-primary/50"><Play className="mr-1.5 inline h-4 w-4 text-primary" />{android} on Play Store</a>}
          {ios > 0 && <a href="#apps" className="rounded-full border border-border bg-card px-4 py-2 font-medium hover:border-primary/50"><Apple className="mr-1.5 inline h-4 w-4 text-primary" />{ios} on App Store</a>}
          {sites.length > 0 && <a href="#websites" className="rounded-full border border-border bg-card px-4 py-2 font-medium hover:border-primary/50"><Globe2 className="mr-1.5 inline h-4 w-4 text-primary" />{sites.length} {sites.length === 1 ? 'website' : 'websites'} live</a>}
        </div>
      </div>

      {apps.length > 0 && (
        <div id="apps" className="mt-10 scroll-mt-32">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-xl font-semibold">Apps on {storesLabel(apps)}</h3>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2"><DeveloperLinks apps={apps} /></div>
          </div>
          <div className="mt-4"><AppCards apps={apps} /></div>
        </div>
      )}

      {sites.length > 0 && (
        <div id="websites" className="mt-10 scroll-mt-32">
          <h3 className="font-display text-xl font-semibold">Live websites</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sites.map((s) => (
              <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" data-testid={`live-site-${s.id}`}
                className="group flex min-w-0 items-center gap-3 rounded-xl border border-border bg-card/50 p-4 transition-colors hover:border-primary/50">
                <span className="grid h-10 w-10 flex-none place-items-center rounded-lg bg-primary/10 text-primary"><Globe2 className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{s.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">{hostOf(s.url)}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 flex-none text-muted-foreground transition-colors group-hover:text-primary" />
              </a>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default LiveShowcase;
