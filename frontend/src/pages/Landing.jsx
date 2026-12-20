import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Ambulance,
  ArrowRight,
  Award,
  Baby,
  Bone,
  Brain,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileHeart,
  HeartPulse,
  Hospital,
  MapPin,
  Microscope,
  Phone,
  Pill,
  Search,
  ShieldCheck,
  Star,
  Stethoscope,
  Users,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { doctorService } from '../api/doctorService';
import { mockDoctors } from '../mock/data';
import { useLocale } from '../context/LocaleContext';
import { PublicSite } from '../components/PublicSite';

const CENTERS = [
  { name: 'Cardiology', icon: HeartPulse, desc: 'Interventional cardiology, electrophysiology, echocardiography, and cardiac rehabilitation.' },
  { name: 'Neurology', icon: Brain, desc: 'Stroke response unit, epilepsy care, neuro-diagnostics, and minimally invasive neurosurgery.' },
  { name: 'Orthopaedics', icon: Bone, desc: 'Joint replacement, sports injury medicine, spine surgery, and physical rehabilitation.' },
  { name: 'Paediatrics', icon: Baby, desc: 'Neonatal care, childhood immunizations, developmental screening, and family medicine.' },
  { name: 'Diagnostics & Lab', icon: Microscope, desc: 'Automated clinical pathology, molecular genetics, MRI/CT imaging, and rapid turnaround.' },
  { name: 'Internal Medicine', icon: Activity, desc: 'Preventive care, chronic disease management, endocrinology, and geriatric medicine.' },
];

const PACKAGES = [
  {
    name: 'Executive Wellness Screening',
    priceUsd: 240,
    badge: 'Most Popular',
    items: ['Comprehensive blood & metabolic panel', 'Resting ECG & chest imaging', 'Physician lifestyle review'],
  },
  {
    name: 'Cardiac Risk Assessment',
    priceUsd: 320,
    badge: 'Heart Center',
    items: ['Lipid & hs-CRP biomarkers', '2D Echocardiogram & stress test', 'Cardiologist consultation'],
  },
  {
    name: 'Comprehensive Family Check',
    priceUsd: 185,
    badge: 'Preventive',
    items: ['Vitamin D, B12 & thyroid panel', 'Vision & dental baseline', 'Digital health summary report'],
  },
];

const STORIES = [
  {
    quote:
      'From emergency triage to my cardiac follow-up, every doctor saw the same up-to-date record. The clarity and calm gave our family complete peace of mind.',
    author: 'Elena M.',
    detail: 'Cardiology Patient · International Care',
  },
  {
    quote:
      'Booking specialist consultations, viewing lab results, and tracking prescriptions online saved us hours during my father’s recovery.',
    author: 'Rohan S.',
    detail: 'Family Caregiver · Orthopaedics',
  },
  {
    quote:
      'The nursing team checked vitals on schedule and coordinated our room transfer smoothly with zero confusion. Truly world-class care.',
    author: 'Claire D.',
    detail: 'Inpatient Care · General Medicine',
  },
];

const FAQS = [
  {
    question: 'How do I book an appointment with a specialist?',
    answer:
      'Use the search bar above or visit Find a Doctor to browse specialists by department. Sign in to the patient portal to pick an available slot and receive instant confirmation.',
  },
  {
    question: 'Can I access lab results, prescriptions, and bills online?',
    answer:
      'Yes. Signed-in patients can view their visit summaries, diagnostic lab status, active prescriptions, and itemized billing invoices from any device.',
  },
  {
    question: 'Do you support international patients and multiple languages?',
    answer:
      'Our portal supports multiple languages right from the top utility bar, and our International Care Desk coordinates records, insurance documentation, and discharge summaries.',
  },
  {
    question: 'What should I do in a medical emergency?',
    answer:
      'For life-threatening symptoms, call your local emergency number immediately or go to the nearest emergency department. Our hospital operates 24/7 Emergency & Trauma triage.',
  },
];

export default function Landing() {
  const { t, formatCurrency } = useLocale();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [doctors, setDoctors] = useState(mockDoctors);

  useEffect(() => {
    let active = true;
    doctorService
      .listPublic()
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setDoctors(data);
        }
      })
      .catch(() => {
        // Keep curated showcase directory smoothly when backend API is offline (e.g. static preview)
      });
    return () => {
      active = false;
    };
  }, []);

  const featuredDoctors = useMemo(() => doctors.slice(0, 3), [doctors]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/find-a-doctor?q=${encodeURIComponent(trimmed)}` : '/find-a-doctor');
  };

  return (
    <PublicSite>
      <main>
        {/* Hero */}
        <section className="surface-pattern border-b border-navy-100/80">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-teal-800 shadow-sm">
                <Award size={15} className="text-teal-600" aria-hidden="true" />
                {t('heroEyebrow')}
              </span>
              <h1 className="mt-6 max-w-2xl font-display text-4xl font-extrabold leading-[1.1] text-ink sm:text-5xl lg:text-[3.5rem]">
                {t('heroTitle')}
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-navy-700">
                {t('heroSubtitle')}
              </p>

              {/* Global Quick Search */}
              <form
                onSubmit={handleSearch}
                className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-navy-200 bg-white p-2 shadow-soft sm:flex-row sm:items-center"
                role="search"
                aria-label="Find doctors and specialties"
              >
                <div className="flex flex-1 items-center gap-2.5 px-3">
                  <Search size={19} className="shrink-0 text-navy-400" aria-hidden="true" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('heroSearchPlaceholder')}
                    className="h-11 w-full bg-transparent text-sm font-medium text-ink placeholder:text-navy-400 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 text-sm font-bold text-white transition hover:bg-teal-800"
                >
                  {t('heroSearchCta')}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/register/patient"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 text-sm font-bold text-white transition hover:bg-navy-800"
                >
                  <CalendarCheck2 size={17} aria-hidden="true" />
                  {t('heroPrimaryCta')}
                </Link>
                <Link
                  to="/care/departments"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-navy-200 bg-white px-5 text-sm font-bold text-navy-800 transition hover:bg-navy-50"
                >
                  {t('heroSecondaryCta')}
                </Link>
              </div>
            </div>

            {/* Integrated Clinical Platform Card */}
            <div className="relative rounded-3xl border border-navy-100 bg-white p-7 shadow-elevated sm:p-9">
              <div className="flex items-center justify-between border-b border-navy-100 pb-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-700">
                    <Hospital size={26} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Unified Hospital OS</p>
                    <h2 className="font-display text-lg font-extrabold text-ink">End-to-End Care Flow</h2>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-success">
                  <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
                  24/7 Live
                </span>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  { icon: Ambulance, title: 'Emergency Triage', desc: 'ESI Level 1–5 priority queue' },
                  { icon: Stethoscope, title: 'Outpatient & EHR', desc: 'Consultations & digital notes' },
                  { icon: FileHeart, title: 'Inpatient & ICU', desc: 'Room transfers & nurse vitals' },
                  { icon: Pill, title: 'Pharmacy & Labs', desc: 'Inventory & STAT diagnostics' },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="rounded-2xl border border-navy-100/80 bg-navy-50/50 p-4">
                    <Icon size={20} className="text-teal-700" aria-hidden="true" />
                    <p className="mt-2.5 text-sm font-bold text-ink">{title}</p>
                    <p className="mt-0.5 text-xs text-navy-700">{desc}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between rounded-2xl bg-teal-50/80 px-4 py-3.5 text-xs font-semibold text-teal-900">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck size={17} className="text-teal-700" aria-hidden="true" />
                  Role-based access for Patients, Doctors, Nurses &amp; Admin
                </span>
                <Link to="/login" className="shrink-0 font-bold text-teal-800 underline-offset-4 hover:underline">
                  Sign in
                </Link>
              </div>
            </div>
          </div>

          {/* Trust Metrics Strip */}
          <div className="border-t border-navy-100 bg-white">
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-7 sm:px-8 lg:grid-cols-4">
              {[
                { icon: Hospital, text: t('trustBeds') },
                { icon: Users, text: t('trustSpecialists') },
                { icon: Ambulance, text: t('trustEmergency') },
                { icon: ShieldCheck, text: t('trustDigital') },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700">
                    <Icon size={19} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-bold text-ink">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Centers of Excellence */}
        <section id="about" className="scroll-mt-24 bg-navy-50/60 py-18 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-teal-700">{t('deptEyebrow')}</p>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-4xl">{t('deptTitle')}</h2>
              </div>
              <Link
                to="/care/departments"
                className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-teal-700 transition hover:text-teal-900"
              >
                {t('deptAll')} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {CENTERS.map(({ name, icon: Icon, desc }) => (
                <Link
                  key={name}
                  to={`/care/departments/${encodeURIComponent(name)}`}
                  className="group rounded-2xl border border-navy-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-soft"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-700 transition group-hover:bg-teal-700 group-hover:text-white">
                    <Icon size={23} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-ink">{name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy-700">{desc}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700">
                    Explore center <ArrowRight size={15} className="transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Physicians */}
        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-700">{t('docEyebrow')}</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-4xl">{t('docTitle')}</h2>
            </div>
            <Link
              to="/find-a-doctor"
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-teal-700 transition hover:text-teal-900"
            >
              {t('docAll')} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {featuredDoctors.map((doctor) => {
              const initials = String(doctor.name || 'DR')
                .replace(/^Dr\.?\s+/i, '')
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();
              return (
                <article
                  key={doctor.id}
                  className="flex flex-col justify-between rounded-2xl border border-navy-100 bg-white p-6 shadow-sm transition hover:shadow-soft"
                >
                  <div>
                    <div className="flex items-center gap-4">
                      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-teal-700 to-navy-800 font-display text-lg font-extrabold text-white">
                        {initials}
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-bold text-ink">{doctor.name}</h3>
                        <p className="text-sm font-semibold text-teal-700">{doctor.specialization || 'Specialist'}</p>
                      </div>
                    </div>
                    <p className="mt-4 text-sm text-navy-700">
                      {doctor.qualification || 'Board-Certified Physician'}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-navy-500">
                      {doctor.experience != null ? `${doctor.experience} years clinical experience` : 'Experienced specialist'}
                      {doctor.timings ? ` · ${doctor.timings}` : ''}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-navy-100 pt-4">
                    <Link
                      to={`/doctors/${doctor.id}`}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-700 hover:text-teal-900"
                    >
                      View profile <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                    <Link
                      to="/login"
                      className="rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800 transition hover:bg-teal-100"
                    >
                      Book visit
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Health Screening Packages */}
        <section className="border-y border-navy-100 bg-teal-50/50 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-teal-700">{t('pkgEyebrow')}</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-4xl">{t('pkgTitle')}</h2>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {PACKAGES.map((pkg) => (
                <div
                  key={pkg.name}
                  className="flex flex-col justify-between rounded-2xl border border-teal-100 bg-white p-6 shadow-sm"
                >
                  <div>
                    <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                      {pkg.badge}
                    </span>
                    <h3 className="mt-4 font-display text-xl font-bold text-ink">{pkg.name}</h3>
                    <p className="mt-2 font-display text-3xl font-extrabold text-teal-800">
                      {formatCurrency(pkg.priceUsd, 'USD')}
                    </p>
                    <ul className="mt-5 space-y-2.5 text-sm text-navy-700">
                      {pkg.items.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-teal-600" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    to="/register/patient"
                    className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl border border-teal-700 px-4 text-sm font-bold text-teal-800 transition hover:bg-teal-700 hover:text-white"
                  >
                    Schedule screening
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Patient Stories */}
        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-700">{t('storiesEyebrow')}</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-4xl">{t('storiesTitle')}</h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STORIES.map((story) => (
              <figure key={story.author} className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
                <div className="flex gap-1 text-amber-500" aria-label="5 out of 5 stars">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={16} fill="currentColor" aria-hidden="true" />
                  ))}
                </div>
                <blockquote className="mt-4 text-sm leading-relaxed text-navy-800">
                  “{story.quote}”
                </blockquote>
                <figcaption className="mt-5 border-t border-navy-100 pt-4">
                  <p className="text-sm font-bold text-ink">{story.author}</p>
                  <p className="text-xs text-navy-500">{story.detail}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-navy-50/60 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <p className="text-center text-xs font-bold uppercase tracking-widest text-teal-700">{t('faqEyebrow')}</p>
            <h2 className="mt-2 text-center font-display text-3xl font-extrabold text-ink sm:text-4xl">
              {t('faqTitle')}
            </h2>
            <div className="mt-8 space-y-3">
              {FAQS.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-2xl border border-navy-100 bg-white px-5 py-1 shadow-sm"
                >
                  <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-3 text-sm font-bold text-ink sm:text-base">
                    <span>{faq.question}</span>
                    <ChevronDown
                      size={19}
                      className="faq-chevron shrink-0 text-teal-700 transition-transform duration-200"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="pb-4 text-sm leading-relaxed text-navy-700">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Contact & Emergency CTA */}
        <section id="contact" className="scroll-mt-24 bg-white py-16 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-700">{t('contactEyebrow')}</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-4xl">
                {t('contactTitle')}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-navy-700">
                Our care coordinators assist local and international patients with specialist scheduling, medical records transfer, insurance verification, and inpatient admission planning.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-2xl border border-navy-100 bg-navy-50/50 p-4">
                  <Phone size={19} className="mt-0.5 text-teal-700" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-navy-500">Helpdesk &amp; Booking</p>
                    <p className="mt-0.5 text-sm font-bold text-ink">
                      <a href="tel:+917890100849" className="hover:text-teal-700">+91 78901 00849</a>
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl border border-navy-100 bg-navy-50/50 p-4">
                  <Clock3 size={19} className="mt-0.5 text-teal-700" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-navy-500">Emergency &amp; Trauma</p>
                    <p className="mt-0.5 text-sm font-bold text-ink">Open 24 hours · Daily</p>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/find-a-doctor"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-700 px-5 text-sm font-bold text-white transition hover:bg-teal-800"
                >
                  <Stethoscope size={17} aria-hidden="true" />
                  {t('navDoctors')}
                </Link>
                <Link
                  to="/login"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-navy-200 bg-white px-5 text-sm font-bold text-navy-800 transition hover:bg-navy-50"
                >
                  {t('navSignIn')}
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-teal-100 bg-gradient-to-br from-navy-900 to-teal-900 p-8 text-white shadow-elevated">
              <div className="flex items-center gap-3 text-teal-200">
                <Ambulance size={26} aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Emergency Protocol</span>
              </div>
              <h3 className="mt-4 font-display text-2xl font-extrabold">Rapid Response &amp; Trauma Readiness</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/80">
                {t('emergencyNote')}
              </p>
              <div className="mt-6 flex items-start gap-3 rounded-2xl bg-white/10 p-4 text-sm">
                <MapPin size={18} className="mt-0.5 shrink-0 text-teal-200" aria-hidden="true" />
                <div>
                  <p className="font-bold text-white">Main Medical Campus</p>
                  <p className="mt-0.5 text-white/80">Outpatient Tower · Inpatient Wing · Level-1 Trauma &amp; ICU Block</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </PublicSite>
  );
}
