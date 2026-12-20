import { Ambulance, Globe, Menu, Phone, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../context/LocaleContext';
import Logo from './Logo';

export function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { locale, setLocale, locales, t } = useLocale();
  const closeMenu = () => setMenuOpen(false);

  const publicLinks = [
    { label: t('navHome'), to: '/' },
    { label: t('navDoctors'), to: '/find-a-doctor' },
    { label: t('navDepartments'), to: '/care/departments' },
    { label: t('navAbout'), href: '/#about' },
    { label: t('navContact'), href: '/#contact' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-navy-100/90 bg-white/95 backdrop-blur-md">
      {/* International Utility & Emergency Bar */}
      <div className="bg-navy-900 text-xs text-white/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-5 py-2 sm:px-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="inline-flex items-center gap-1.5 font-semibold text-teal-200">
              <Ambulance size={14} aria-hidden="true" />
              {t('emergencyBanner')}
            </span>
            <a
              href="tel:+917890100849"
              className="hidden items-center gap-1.5 font-semibold text-white transition hover:text-teal-200 sm:inline-flex"
            >
              <Phone size={13} aria-hidden="true" />
              +91 78901 00849
            </a>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1 text-white/75 md:inline-flex">
              <ShieldCheck size={13} aria-hidden="true" />
              JCI &amp; ISO 27001 Aligned
            </span>
            <label className="inline-flex items-center gap-1.5 text-white/90">
              <Globe size={13} className="text-teal-200" aria-hidden="true" />
              <span className="sr-only">Language</span>
              <select
                value={locale}
                onChange={(e) => setLocale(e.target.value)}
                aria-label="Select language"
                className="cursor-pointer rounded bg-white/10 px-2 py-0.5 text-xs font-bold text-white outline-none transition hover:bg-white/20 focus:ring-2 focus:ring-teal-200"
              >
                {locales.map((item) => (
                  <option key={item.code} value={item.code} className="text-ink">
                    {item.label} · {item.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="mx-auto flex min-h-[74px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" onClick={closeMenu} aria-label="SEBASETHU home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Public navigation">
          {publicLinks.map((link) =>
            link.href ? (
              <a
                key={link.label}
                href={link.href}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-navy-700 transition hover:text-teal-700"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                to={link.to}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-navy-700 transition hover:text-teal-700"
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/login"
            className="inline-flex min-h-10 items-center rounded-lg px-3.5 text-sm font-bold text-navy-800 transition hover:bg-navy-50"
          >
            {t('navSignIn')}
          </Link>
          <Link
            to="/register/patient"
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-teal-700 px-4 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
          >
            {t('navRegister')}
          </Link>
        </div>
        <button
          type="button"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-navy-700 hover:bg-navy-50 lg:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        >
          {menuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <nav className="border-t border-navy-100 bg-white px-5 py-4 lg:hidden" aria-label="Mobile public navigation">
          <div className="mx-auto max-w-7xl space-y-1">
            {publicLinks.map((link) =>
              link.href ? (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={closeMenu}
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-navy-700 hover:bg-navy-50"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={closeMenu}
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-navy-700 hover:bg-navy-50"
                >
                  {link.label}
                </Link>
              ),
            )}
            <div className="mt-3 grid gap-2 border-t border-navy-100 pt-3">
              <Link
                to="/login"
                onClick={closeMenu}
                className="flex min-h-11 items-center justify-center rounded-lg bg-teal-50 px-3 text-sm font-bold text-teal-800"
              >
                {t('navSignIn')}
              </Link>
              <Link
                to="/register/patient"
                onClick={closeMenu}
                className="flex min-h-11 items-center justify-center rounded-lg bg-teal-700 px-3 text-sm font-bold text-white"
              >
                {t('navRegister')}
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

export function PublicFooter() {
  const { t } = useLocale();
  return (
    <footer className="border-t border-navy-100 bg-navy-900 text-white/85">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Link to="/" aria-label="SEBASETHU home">
            <Logo light />
          </Link>
          <p className="mt-4 text-sm leading-6 text-navy-200">{t('footerTagline')}</p>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Patient Care</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/find-a-doctor" className="text-navy-200 transition hover:text-white">Find a Doctor</Link></li>
            <li><Link to="/care/departments" className="text-navy-200 transition hover:text-white">Centers of Excellence</Link></li>
            <li><Link to="/register/patient" className="text-navy-200 transition hover:text-white">Book an Appointment</Link></li>
            <li><Link to="/login" className="text-navy-200 transition hover:text-white">Patient &amp; Staff Portal</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Hospital Systems</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-navy-200">
            <li>Inpatient Admissions &amp; Bed Tracking</li>
            <li>Diagnostic Lab &amp; Radiology</li>
            <li>Pharmacy &amp; Inventory</li>
            <li>Emergency ESI Triage</li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Emergency &amp; Access</h2>
          <p className="mt-4 text-sm leading-6 text-navy-200">{t('emergencyNote')}</p>
          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3.5 text-sm">
            <p className="font-bold text-teal-200">24/7 Clinical Helpdesk</p>
            <p className="mt-1 font-semibold text-white">
              <a href="tel:+917890100849" className="hover:text-teal-200">+91 78901 00849</a>
            </p>
            <p className="mt-0.5 text-xs text-navy-200">care@sebasethu-medical.org</p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-xs text-navy-200 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 sm:flex-row">
          <p>© {new Date().getFullYear()} SEBASETHU International Medical Center. All rights reserved.</p>
          <p className="flex flex-wrap items-center gap-4">
            <span>Privacy &amp; Data Protection</span>
            <span>Accessibility (WCAG 2.1 AA)</span>
            <span>Clinical Governance</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

export function PublicSite({ children }) {
  return (
    <div className="min-h-screen bg-white text-ink">
      <PublicHeader />
      {children}
      <PublicFooter />
    </div>
  );
}
