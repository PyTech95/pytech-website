import Link from 'next/link';
import { Mail, Phone, MapPin, ExternalLink } from 'lucide-react';
import { COMPANY, PILLARS, getServicesByPillar } from '@/lib/data';

export function Footer({ services = [] }) {
  return (
    <footer className="relative mt-24 border-t border-border/60 bg-card/40">
      <div className="container mx-auto px-6 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <Link href="/" data-testid="footer-logo-link" aria-label="PyTech Digital home" className="flex items-center gap-3">
                <img src="/pt-logo.png" alt="PyTech Digital" data-testid="footer-logo-image" className="brand-logo h-16 w-16 object-contain" />
                <span className="leading-tight">
                  <span className="block font-display text-lg font-bold tracking-tight text-foreground">PyTech Digital</span>
                  <span className="block text-xs font-medium text-muted-foreground">Private Limited</span>
                </span>
              </Link>
            </div>
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">{COMPANY.description}</p>
            <div className="mt-5 space-y-2 text-sm text-muted-foreground">
              <a href={COMPANY.mapUrl} target="_blank" rel="noopener noreferrer" data-testid="footer-address-map-link" aria-label="Open PyTech Digital office in Google Maps" className="group flex items-start gap-2 hover:text-foreground">
                <MapPin className="mt-0.5 h-4 w-4 flex-none text-primary" />
                <span>
                  {COMPANY.address}
                  <span className="mt-1 flex items-center gap-1 text-xs font-medium text-primary group-hover:underline">Open in Google Maps <ExternalLink className="h-3 w-3" /></span>
                </span>
              </a>
              <a href={`mailto:${COMPANY.email}`} data-testid="footer-email-link" className="flex items-center gap-2 hover:text-foreground"><Mail className="h-4 w-4 text-primary" /> {COMPANY.email}</a>
              <a href={`tel:${COMPANY.phone.replace(/\s+/g, '')}`} data-testid="footer-phone-link" className="flex items-center gap-2 hover:text-foreground"><Phone className="h-4 w-4 text-primary" /> {COMPANY.phone}</a>
            </div>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <Link href="/services" className="text-muted-foreground transition-colors hover:text-foreground">Services</Link>
              <Link href="/pricing" data-testid="footer-pricing" className="text-muted-foreground transition-colors hover:text-foreground">Pricing</Link>
              <Link href="/work" className="text-muted-foreground transition-colors hover:text-foreground">Our Work</Link>
              <Link href="/work#apps" data-testid="footer-live-apps" className="text-muted-foreground transition-colors hover:text-foreground">Our Apps</Link>
              <Link href="/work#websites" data-testid="footer-live-websites" className="text-muted-foreground transition-colors hover:text-foreground">Live Websites</Link>
              <Link href="/careers" className="text-muted-foreground transition-colors hover:text-foreground">Careers</Link>
              <Link href="/blog" data-testid="footer-blog" className="text-muted-foreground transition-colors hover:text-foreground">Blog / News</Link>
              <Link href="/support" className="text-muted-foreground transition-colors hover:text-foreground">Support</Link>
              <Link href="/locations" className="text-muted-foreground transition-colors hover:text-foreground">Locations</Link>
              <Link href="/case-studies" className="text-muted-foreground transition-colors hover:text-foreground">Case Studies</Link>
            </div>
          </div>
          {PILLARS.map((p) => (
            <div key={p.key}>
              <Link href={`/services#${p.key}`} data-testid={`footer-pillar-${p.key}`} className="font-display text-sm font-semibold hover:underline" style={{ color: p.accent }}>{p.label}</Link>
              <ul className="mt-3 space-y-2">
                {services.filter((s) => s.pillar === p.key).map((s) => (
                  <li key={s.slug}>
                    <Link data-testid={`footer-service-${s.slug}`} href={`/services/${s.slug}`} className="text-sm text-muted-foreground transition-colors hover:text-foreground">{s.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/60 pt-6 text-sm text-muted-foreground md:flex-row">
          <p>© {new Date().getFullYear()} {COMPANY.legalName}. All rights reserved.</p>
          <p>
            <Link href="/locations/noida" className="hover:text-foreground">Noida</Link> · <Link href="/locations/gurugram" className="hover:text-foreground">Gurugram</Link> · <Link href="/locations" className="hover:text-foreground">Global</Link> — Build. Brand. Market. Automate.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
