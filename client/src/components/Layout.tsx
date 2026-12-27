import { Menu, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { ButtonLink } from './ui';

const NAV = [
  ['/', 'Home'],
  ['/find-legal-aid', 'Find Legal Aid'],
  ['/know-your-rights', 'Know Your Rights'],
  ['/resources', 'Legal Resources'],
  ['/faqs', 'FAQs'],
  ['/contact', 'Contact'],
] as const;

export const DISCLAIMER =
  'NyayaSetu is an educational legal awareness and legal aid discovery platform. It does not provide legal advice or replace consultation with a qualified legal professional.';

/** The mark is a bridge: "setu" means bridge, "nyaya" means justice. */
export function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className={`flex items-center gap-2.5 ${light ? 'text-white' : 'text-navy-900'}`}>
      <svg viewBox="0 0 32 24" aria-hidden className="h-6 w-8" fill="none" stroke="currentColor" strokeWidth="2.6">
        <path d="M1 4h30M6 4v18M26 4v18M6 22a10 10 0 0 1 20 0" />
      </svg>
      <span className="text-xl font-extrabold tracking-tight">NyayaSetu</span>
    </span>
  );
}

/** New pages start at the top; links with a #section go to that section. */
export function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header>
      <div className="on-navy bg-navy-950 text-sm text-white">
        <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2">
          <p>Student project for legal awareness. Not a government website.</p>
          <a href="tel:15100" className="inline-flex items-center gap-1.5 font-semibold underline-offset-4 hover:underline">
            <Phone aria-hidden className="size-3.5" /> Free legal aid helpline: 15100
          </a>
        </div>
      </div>
      <div className="border-b border-line bg-white">
        <div className="shell flex items-center justify-between gap-4 py-3.5">
          <Link to="/" aria-label="NyayaSetu home"><Brand /></Link>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-sm border border-line-strong px-3 py-2 font-semibold text-navy-900 lg:hidden"
            aria-expanded={open}
            aria-controls="main-nav"
            onClick={() => setOpen(!open)}
          >
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />} Menu
          </button>
          <nav id="main-nav" aria-label="Main" className="hidden items-center gap-5 lg:flex">
            <NavItems />
          </nav>
        </div>
        {open && (
          <nav aria-label="Main" className="shell flex flex-col gap-1 border-t border-line py-3 lg:hidden">
            <NavItems />
          </nav>
        )}
      </div>
    </header>
  );
}

function NavItems() {
  return (
    <>
      {NAV.map(([to, label]) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `border-b-2 py-2 font-medium lg:py-1 ${isActive ? 'border-navy-900 text-navy-900' : 'border-transparent text-muted hover:text-navy-900'}`
          }
        >
          {label}
        </NavLink>
      ))}
      <ButtonLink to="/request-assistance" variant="positive" className="mt-2 lg:mt-0 lg:py-2">Request help</ButtonLink>
    </>
  );
}

function Footer() {
  const columns = [
    ['Get help', [['/find-legal-aid', 'Find legal aid'], ['/request-assistance', 'Request help'], ['/contact', 'Helplines and contact'], ['/faqs', 'FAQs']]],
    ['Learn', [['/know-your-rights', 'Know your rights'], ['/resources', 'Legal resources'], ['/resources/how-to-apply-for-free-legal-aid', 'How to apply for legal aid'], ['/resources/income-limits-by-state', 'Income limits by state']]],
    ['About', [['/about', 'About this project'], ['/about#disclaimer', 'Disclaimer'], ['/about#privacy', 'Privacy notice'], ['/admin', 'Admin login']]],
  ] as const;
  return (
    <footer className="on-navy mt-auto bg-navy-950 text-navy-100">
      <div className="shell grid gap-10 py-12 md:grid-cols-[1.4fr_2fr]">
        <div>
          <Brand light />
          <p className="mt-4 max-w-sm">{DISCLAIMER}</p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map(([heading, links]) => (
            <nav key={heading} aria-label={heading}>
              <p className="font-semibold text-white">{heading}</p>
              <ul className="mt-3 space-y-2.5">
                {links.map(([to, label]) => (
                  <li key={to}><Link to={to} className="underline-offset-4 hover:text-white hover:underline">{label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="border-t border-navy-700">
        <p className="shell py-4 text-sm">Academic prototype. Not affiliated with NALSA or any government body.</p>
      </div>
    </footer>
  );
}

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:m-2 focus:bg-white focus:p-3">Skip to main content</a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none"><Outlet /></main>
      <Footer />
    </div>
  );
}
