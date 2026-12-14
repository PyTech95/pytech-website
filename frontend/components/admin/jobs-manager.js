'use client';

import { useMemo, useState } from 'react';
import { Plus, Save, Trash2, X, Pencil, MapPin, Clock, ExternalLink, Inbox } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Icon } from '@/components/site/icon';
import { JOB_DEPARTMENTS, orderDepartments } from '@/lib/data';

const TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract'];
const ICONS = [
  ['Briefcase', 'Briefcase — general'], ['TrendingUp', 'Growth — sales'], ['Users', 'People — HR'],
  ['Code2', 'Code — developer'], ['Server', 'Server — backend'], ['Smartphone', 'Phone — mobile apps'],
  ['Palette', 'Palette — design'], ['PenTool', 'Pen — creative'], ['Search', 'Search — SEO'],
  ['Megaphone', 'Megaphone — marketing'], ['BarChart3', 'Chart — analytics / finance'],
  ['Headphones', 'Headphones — support'], ['Bot', 'Bot — AI / automation'], ['Sparkles', 'Sparkles — other'],
];
const blank = () => ({ title: '', department: '', type: 'Full-time', location: 'Gurugram', experience: '', icon: 'Briefcase', blurb: '', responsibilities: '', requirements: '', status: 'published' });
const isLive = (job) => job.status === 'published';

// Careers roles: add, edit, delete and switch each one on or off for the public careers page.
export function JobsManager({ adminKey, jobs, loading, reload, applications = [] }) {
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toggling, setToggling] = useState([]);
  const [filter, setFilter] = useState('all');
  const headers = { 'x-admin-key': adminKey, 'Content-Type': 'application/json' };
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const allDepartments = useMemo(() => orderDepartments([...JOB_DEPARTMENTS, ...jobs.map((j) => j.department)]), [jobs]);
  const applicationCounts = useMemo(() => {
    const counts = {};
    for (const a of applications) if (a.roleSlug) counts[a.roleSlug] = (counts[a.roleSlug] || 0) + 1;
    return counts;
  }, [applications]);
  const liveCount = jobs.filter(isLive).length;
  const visible = jobs.filter((j) => filter === 'all' || (filter === 'live') === isLive(j));
  const groups = orderDepartments(visible.map((j) => j.department)).map((dept) => [dept, visible.filter((j) => j.department === dept)]);

  function edit(job) {
    setForm(job ? { ...job, responsibilities: (job.responsibilities || []).join('\n'), requirements: (job.requirements || []).join('\n') } : blank());
    requestAnimationFrame(() => document.getElementById('manager-jobs')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  async function request(method, body, query = '') {
    const res = await fetch(`/api/cms/jobs${query}`, { method, headers, ...(body ? { body: JSON.stringify(body) } : {}) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
    return data;
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      // Reuse an existing department's spelling so "engineering" and "Engineering" don't become two groups.
      const typed = form.department.trim();
      const department = allDepartments.find((d) => d.toLowerCase() === typed.toLowerCase()) || typed;
      const { item } = await request(form.id ? 'PUT' : 'POST', { ...form, department });
      toast.success(isLive(item) ? 'Saved — live on the careers page' : 'Saved — hidden from the careers page');
      setForm(null);
      await reload();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }

  async function toggle(job) {
    const status = isLive(job) ? 'draft' : 'published';
    setToggling((ids) => [...ids, job.id]);
    try {
      await request('PUT', { ...job, status });
      toast.success(status === 'published' ? `“${job.title}” is now live on the careers page` : `“${job.title}” is now hidden`);
      await reload();
    } catch (err) { toast.error(err.message); } finally { setToggling((ids) => ids.filter((id) => id !== job.id)); }
  }

  async function remove(job) {
    if (!window.confirm(`Delete “${job.title}”? It will be removed from the careers page. Applications already received stay in the Applications tab.`)) return;
    setBusy(true);
    try {
      await request('DELETE', null, `?id=${encodeURIComponent(job.id)}`);
      if (form?.id === job.id) setForm(null);
      toast.success('Job deleted');
      await reload();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }

  return (
    <section id="manager-jobs" className="min-w-0 scroll-mt-28" data-testid="jobs-manager">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold">Jobs</h2>
          <p data-testid="jobs-counts" className="text-sm text-muted-foreground">{liveCount} live on the careers page · {jobs.length - liveCount} hidden</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline"><a href="/careers" target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-2 h-4 w-4" />View careers page</a></Button>
          <Button data-testid="jobs-add" onClick={() => edit(null)} disabled={busy}><Plus className="mr-2 h-4 w-4" />Add new job</Button>
        </div>
      </div>

      {form && (
        <form onSubmit={save} data-testid="jobs-form" className="mb-8 space-y-5 rounded-2xl border border-border bg-card/50 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold">{form.id ? 'Edit job' : 'New job'}</h3>
            <Button type="button" variant="ghost" size="icon" aria-label="Close editor" data-testid="jobs-cancel" disabled={busy} onClick={() => setForm(null)}><X className="h-4 w-4" /></Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="job-title">Job title *</Label>
              <Input id="job-title" data-testid="jobs-title" value={form.title} onChange={set('title')} required maxLength={150} placeholder="e.g. React Native Developer" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-department">Department *</Label>
              <Input id="job-department" data-testid="jobs-department" list="job-departments" value={form.department} onChange={set('department')} required maxLength={60} placeholder="Pick one or type a new department" />
              <datalist id="job-departments">{allDepartments.map((d) => <option key={d} value={d} />)}</datalist>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-type">Job type</Label>
              <select id="job-type" data-testid="jobs-type" value={form.type || 'Full-time'} onChange={set('type')} className="cms-select">
                {[...new Set([...TYPES, form.type || 'Full-time'])].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-location">Location</Label>
              <Input id="job-location" data-testid="jobs-location" value={form.location || ''} onChange={set('location')} maxLength={120} placeholder="e.g. Gurugram / Remote" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-experience">Experience</Label>
              <Input id="job-experience" data-testid="jobs-experience" value={form.experience || ''} onChange={set('experience')} maxLength={60} placeholder="e.g. 1–4 years" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-icon">Icon</Label>
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 flex-none place-items-center rounded-lg border border-border bg-background text-primary"><Icon name={form.icon} className="h-5 w-5" /></span>
                <select id="job-icon" data-testid="jobs-icon" value={form.icon || 'Briefcase'} onChange={set('icon')} className="cms-select">
                  {ICONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-status">Show on careers page</Label>
              <div className="flex h-10 items-center gap-3">
                <Switch id="job-status" data-testid="jobs-status" checked={isLive(form)} onCheckedChange={(on) => setForm((f) => ({ ...f, status: on ? 'published' : 'draft' }))} />
                <span className="text-sm text-muted-foreground">{isLive(form) ? 'Live — visitors can see and apply' : 'Hidden — saved but not shown'}</span>
              </div>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="job-blurb">Short description *</Label>
            <Textarea id="job-blurb" data-testid="jobs-blurb" value={form.blurb || ''} onChange={set('blurb')} rows={2} required maxLength={1000} placeholder="One or two lines shown on the job card." />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="job-responsibilities">Responsibilities (one per line)</Label>
              <Textarea id="job-responsibilities" data-testid="jobs-responsibilities" value={form.responsibilities || ''} onChange={set('responsibilities')} rows={6} placeholder={'Build and ship features\nWork with the design team'} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-requirements">Requirements (one per line)</Label>
              <Textarea id="job-requirements" data-testid="jobs-requirements" value={form.requirements || ''} onChange={set('requirements')} rows={6} placeholder={'2+ years of experience\nStrong communication skills'} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" data-testid="jobs-save" disabled={busy}><Save className="mr-2 h-4 w-4" />{busy ? 'Saving…' : form.id ? 'Save changes' : isLive(form) ? 'Post job' : 'Save as hidden'}</Button>
            <Button type="button" variant="ghost" disabled={busy} onClick={() => setForm(null)}>Cancel</Button>
          </div>
        </form>
      )}

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter jobs">
        {[['all', `All (${jobs.length})`], ['live', `Live (${liveCount})`], ['hidden', `Hidden (${jobs.length - liveCount})`]].map(([value, label]) => (
          <button key={value} type="button" data-testid={`jobs-filter-${value}`} aria-pressed={filter === value} onClick={() => setFilter(value)} className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${filter === value ? 'border-primary bg-primary/10 text-foreground' : 'border-border text-muted-foreground hover:text-foreground'}`}>{label}</button>
        ))}
      </div>

      {!visible.length && (
        <div data-testid="jobs-empty" className="rounded-2xl border border-dashed border-border bg-card/30 p-10 text-center text-sm text-muted-foreground">
          {loading ? 'Loading…' : jobs.length ? 'No jobs in this filter.' : 'No jobs yet. Use “Add new job” to post your first opening.'}
        </div>
      )}

      <div className="space-y-8">
        {groups.map(([dept, rows]) => (
          <div key={dept}>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{dept} <span className="opacity-60">· {rows.length}</span></h3>
            <div className="divide-y divide-border rounded-2xl border border-border bg-card/50">
              {rows.map((job) => {
                const live = isLive(job);
                const received = applicationCounts[job.slug] || 0;
                return (
                  <div key={job.id} data-testid={`jobs-item-${job.slug}`} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
                    <span className={`grid h-10 w-10 flex-none place-items-center rounded-xl border border-border bg-background ${live ? 'text-primary' : 'text-muted-foreground'}`}><Icon name={job.icon} className="h-5 w-5" /></span>
                    <div className={`min-w-0 flex-1 basis-56 ${live ? '' : 'opacity-60'}`}>
                      <p className="break-words font-display font-semibold leading-snug">{job.title}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        {job.type && <span>{job.type}</span>}
                        {job.location && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location}</span>}
                        {job.experience && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{job.experience}</span>}
                        <span className="inline-flex items-center gap-1"><Inbox className="h-3 w-3" />{received} application{received === 1 ? '' : 's'}</span>
                      </p>
                    </div>
                    <div className="flex flex-none items-center gap-1">
                      <label className="mr-2 flex cursor-pointer items-center gap-2 text-xs font-medium">
                        <span data-testid={`jobs-status-${job.slug}`} className={live ? 'text-emerald-500' : 'text-muted-foreground'}>{live ? 'Live' : 'Hidden'}</span>
                        <Switch data-testid={`jobs-toggle-${job.slug}`} aria-label={`${live ? 'Hide' : 'Show'} ${job.title} on the careers page`} checked={live} disabled={busy || toggling.includes(job.id)} onCheckedChange={() => toggle(job)} />
                      </label>
                      <Button size="icon" variant="ghost" title="Edit" aria-label={`Edit ${job.title}`} data-testid={`jobs-edit-${job.slug}`} disabled={busy} onClick={() => edit(job)}><Pencil className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" className="text-destructive" title="Delete" aria-label={`Delete ${job.title}`} data-testid={`jobs-delete-${job.slug}`} disabled={busy} onClick={() => remove(job)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default JobsManager;
