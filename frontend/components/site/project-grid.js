'use client';

import { useState } from 'react';
import { ArrowUpRight, Clock, FolderGit2 } from 'lucide-react';

function ProjectImage({ project: p, prefix }) {
  const [failedSource, setFailedSource] = useState(null);
  return <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden border-b border-border bg-secondary/30">
    {p.image && failedSource !== p.image ? <img data-testid={`${prefix}-image-${p.id}`} src={p.image} alt={p.name} loading="lazy" onError={() => setFailedSource(p.image)} className="absolute inset-0 h-full w-full object-contain p-5 transition-transform duration-300 group-hover:scale-[1.02]" /> : <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center"><FolderGit2 className="h-10 w-10 text-primary/60" /><span className="text-sm text-muted-foreground">{p.name}</span></div>}
  </div>;
}

export const ProjectGrid = ({ projects, prefix = 'work' }) => <div className="grid min-w-0 gap-6 md:grid-cols-2 lg:grid-cols-3">
  {projects.map((p) => <article key={p.id} data-testid={`${prefix}-project-${p.id}`} className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card/50 transition-colors hover:border-primary/50">
    <ProjectImage project={p} prefix={prefix} />
    <div className="flex flex-1 flex-col gap-3 p-5 [overflow-wrap:anywhere]">
      {p.category && <p className="text-xs font-medium text-primary">{p.category}</p>}
      <h3 data-testid={`${prefix}-name-${p.id}`} className="font-display text-lg font-semibold">{p.name}</h3>
      {p.client && <p className="text-xs text-muted-foreground">{p.client}</p>}
      {p.description && <p className="text-sm text-muted-foreground">{p.description}</p>}
      {p.challenges && <div className="border-l-2 border-primary/40 pl-3"><p className="text-xs font-semibold">The challenge</p><p className="mt-1 text-sm text-muted-foreground">{p.challenges}</p></div>}
      {p.tech?.length > 0 && <p className="text-xs text-muted-foreground">{p.tech.join(' · ')}</p>}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
        {p.deliveryTime && <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" />{p.deliveryTime}</span>}
        <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {p.playStoreUrl && <a data-testid={`${prefix}-play-${p.id}`} href={p.playStoreUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">Play Store <ArrowUpRight className="h-4 w-4" /></a>}
          {p.appStoreUrl && <a data-testid={`${prefix}-ios-${p.id}`} href={p.appStoreUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">App Store <ArrowUpRight className="h-4 w-4" /></a>}
          {p.url && <a data-testid={`${prefix}-visit-${p.id}`} href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">Visit project <ArrowUpRight className="h-4 w-4" /></a>}
        </span>
      </div>
    </div>
  </article>)}
</div>;