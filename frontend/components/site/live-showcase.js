'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { ArrowUpRight, Globe2, Play, Smartphone } from 'lucide-react';
import { contentFetcher } from './content-provider';

// "Live now" directory for the Our Work page: every app with a Play Store / App Store link,
// and every project with a live website URL. All data comes from Admin → Our Work projects.

const hostOf = (url) => {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
};

function AppIcon({ app }) {
  const [failed, setFailed] = useState(false);
  if (app.image && !failed) {
    return <img src={app.image} alt="" loading="lazy" onError={() => setFailed(true)} className="h-14 w-14 flex-none rounded-2xl border border-border bg-background object-cover" />;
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

export function LiveShowcase() {
  const { data } = useSWR('/api/projects', contentFetcher);
  const projects = data?.projects || [];
  const apps = projects.filter((p) => p.playStoreUrl || p.appStoreUrl);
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
          {ios > 0 && <a href="#apps" className="rounded-full border border-border bg-card px-4 py-2 font-medium hover:border-primary/50"><Smartphone className="mr-1.5 inline h-4 w-4 text-primary" />{ios} on App Store</a>}
          {sites.length > 0 && <a href="#websites" className="rounded-full border border-border bg-card px-4 py-2 font-medium hover:border-primary/50"><Globe2 className="mr-1.5 inline h-4 w-4 text-primary" />{sites.length} {sites.length === 1 ? 'website' : 'websites'} live</a>}
        </div>
      </div>

      {apps.length > 0 && (
        <div id="apps" className="mt-10 scroll-mt-32">
          <h3 className="font-display text-xl font-semibold">Apps on Play Store &amp; App Store</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
                  {a.appStoreUrl && <StoreButton href={a.appStoreUrl} icon={Smartphone} small="Download on the" big="App Store" testId={`live-app-ios-${a.id}`} />}
                </div>
              </article>
            ))}
          </div>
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
