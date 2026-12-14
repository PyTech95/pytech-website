import { COMPANY, orderDepartments } from '@/lib/data';
import { listContent } from '@/lib/cms';
import { CareersClient } from '@/components/site/careers-client';

import { pageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export async function generateMetadata() { return pageMetadata('/careers', BASE_METADATA); }

const BASE_METADATA = {
  title: 'Careers — Join PyTech Digital | Jobs in Gurugram & Remote',
  description: 'Build your career at PyTech Digital. Open roles in Sales (BDE, BDM), People (HR), Engineering (Frontend, Full-Stack, iOS, Android) and Marketing (SEO, Social Media). Apply online with your resume.',
  alternates: { canonical: '/careers' },
  openGraph: {
    title: 'Careers at PyTech Digital',
    description: 'Open roles across engineering, sales, design and marketing. Apply online with your resume.',
    url: `${COMPANY.url}/careers`,
    type: 'website',
  },
};

const EMPLOYMENT_TYPES = { 'full-time': 'FULL_TIME', 'part-time': 'PART_TIME', internship: 'INTERN', contract: 'CONTRACTOR' };
const esc = (text) => String(text || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const list = (heading, items) => (items?.length ? `<p><strong>${heading}</strong></p><ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : '');

// Structured data for Google Jobs — only roles that are enabled in Admin → Jobs.
const jobPostingSchema = (jobs) => ({
  '@context': 'https://schema.org',
  '@graph': jobs.map((j) => {
    const posted = String(j.publishedAt || j.createdAt || '').slice(0, 10);
    return {
      '@type': 'JobPosting',
      title: j.title,
      description: `<p>${esc(j.blurb)}</p>${list('Responsibilities', j.responsibilities)}${list('Requirements', j.requirements)}`,
      ...(posted ? { datePosted: posted } : {}),
      employmentType: EMPLOYMENT_TYPES[String(j.type || '').toLowerCase()] || 'FULL_TIME',
      hiringOrganization: { '@type': 'Organization', name: COMPANY.name, sameAs: COMPANY.url },
      jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: 'Gurugram', addressRegion: 'Haryana', addressCountry: 'IN' } },
      ...(/remote/i.test(j.location || '') ? { jobLocationType: 'TELECOMMUTE' } : {}),
      applicantLocationRequirements: { '@type': 'Country', name: 'India' },
      industry: 'Information Technology & Services',
    };
  }),
});

export default async function CareersPage() {
  const jobs = await listContent('jobs');
  // Only the fields the page shows are sent to the browser.
  const cards = jobs.map(({ slug, title, department, type, location, experience, icon, blurb, responsibilities = [], requirements = [] }) => (
    { slug, title, department, type, location, experience, icon, blurb, responsibilities, requirements }
  ));
  return (
    <>
      {jobs.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingSchema(jobs)).replace(/</g, '\\u003c') }} />}
      <CareersClient jobs={cards} departments={orderDepartments(cards.map((j) => j.department))} />
    </>
  );
}
