import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const SUPPORTED_LOCALES = [
  { code: 'en', label: 'EN', name: 'English', currency: 'USD', localeTag: 'en-US' },
  { code: 'es', label: 'ES', name: 'Español', currency: 'EUR', localeTag: 'es-ES' },
  { code: 'fr', label: 'FR', name: 'Français', currency: 'EUR', localeTag: 'fr-FR' },
  { code: 'hi', label: 'HI', name: 'हिन्दी', currency: 'INR', localeTag: 'hi-IN' },
];

const MESSAGES = {
  en: {
    emergencyBanner: '24/7 Emergency & Trauma Care',
    emergencyNote: 'For life-threatening emergencies, call your local emergency number immediately.',
    navHome: 'Home',
    navDoctors: 'Find a Doctor',
    navDepartments: 'Centers of Excellence',
    navAbout: 'About',
    navContact: 'Contact',
    navSignIn: 'Portal Sign In',
    navRegister: 'Patient Registration',
    heroEyebrow: 'Accredited Multi-Specialty Care',
    heroTitle: 'Compassionate medicine, engineered for global standards.',
    heroSubtitle:
      'Connect with board-certified specialists, book consultations, track diagnostics and inpatient care, and manage prescriptions in one unified digital health platform.',
    heroSearchPlaceholder: 'Search doctors, specialties, or conditions…',
    heroSearchCta: 'Search',
    heroPrimaryCta: 'Book Appointment',
    heroSecondaryCta: 'Explore Departments',
    trustBeds: '420+ Beds & ICU Suites',
    trustSpecialists: '160+ Board-Certified Doctors',
    trustEmergency: '24/7 Trauma & Ambulance',
    trustDigital: 'Unified Digital Health Record',
    deptEyebrow: 'Centers of Excellence',
    deptTitle: 'Specialized clinical care under one roof',
    deptAll: 'View all departments',
    docEyebrow: 'Meet Our Physicians',
    docTitle: 'Experienced specialists dedicated to your recovery',
    docAll: 'Browse full directory',
    pkgEyebrow: 'Preventive Medicine',
    pkgTitle: 'Comprehensive health screening packages',
    faqEyebrow: 'Patient Guide',
    faqTitle: 'Frequently asked questions',
    storiesEyebrow: 'Patient Outcomes',
    storiesTitle: 'Trusted by patients and families worldwide',
    contactEyebrow: 'Visit & Contact',
    contactTitle: 'International care desk & hospital location',
    footerTagline:
      'Delivering evidence-based clinical excellence across outpatient, inpatient, emergency, and preventive medicine.',
  },
  es: {
    emergencyBanner: 'Urgencias y Trauma 24/7',
    emergencyNote: 'En emergencias graves, llame de inmediato a su servicio de emergencias local.',
    navHome: 'Inicio',
    navDoctors: 'Buscar Médico',
    navDepartments: 'Especialidades',
    navAbout: 'Nosotros',
    navContact: 'Contacto',
    navSignIn: 'Iniciar Sesión',
    navRegister: 'Registro de Paciente',
    heroEyebrow: 'Atención Multiespecialidad Acreditada',
    heroTitle: 'Medicina compasiva con estándares internacionales.',
    heroSubtitle:
      'Conéctese con especialistas certificados, reserve consultas, siga diagnósticos y gestione recetas desde una sola plataforma clínica digital.',
    heroSearchPlaceholder: 'Buscar médicos, especialidades o condiciones…',
    heroSearchCta: 'Buscar',
    heroPrimaryCta: 'Reservar Cita',
    heroSecondaryCta: 'Ver Especialidades',
    trustBeds: '420+ Camas y UCI',
    trustSpecialists: '160+ Médicos Certificados',
    trustEmergency: 'Trauma y Ambulancia 24/7',
    trustDigital: 'Historia Clínica Unificada',
    deptEyebrow: 'Centros de Excelencia',
    deptTitle: 'Atención clínica especializada bajo un mismo techo',
    deptAll: 'Ver todas las especialidades',
    docEyebrow: 'Nuestro Equipo Médico',
    docTitle: 'Especialistas dedicados a su recuperación',
    docAll: 'Ver directorio completo',
    pkgEyebrow: 'Medicina Preventiva',
    pkgTitle: 'Programas integrales de chequeo médico',
    faqEyebrow: 'Guía del Paciente',
    faqTitle: 'Preguntas frecuentes',
    storiesEyebrow: 'Experiencias',
    storiesTitle: 'La confianza de pacientes y familias en todo el mundo',
    contactEyebrow: 'Contacto y Ubicación',
    contactTitle: 'Atención internacional y ubicación del hospital',
    footerTagline:
      'Excelencia clínica basada en evidencia en atención ambulatoria, hospitalización, urgencias y prevención.',
  },
  fr: {
    emergencyBanner: 'Urgences & Traumatologie 24h/24',
    emergencyNote: "En cas d'urgence vitale, appelez immédiatement les secours locaux.",
    navHome: 'Accueil',
    navDoctors: 'Trouver un Médecin',
    navDepartments: 'Pôles d’Excellence',
    navAbout: 'À propos',
    navContact: 'Contact',
    navSignIn: 'Connexion Portail',
    navRegister: 'Inscription Patient',
    heroEyebrow: 'Soins Multispécialités Accrédités',
    heroTitle: 'Une médecine humaine, aux standards internationaux.',
    heroSubtitle:
      'Consultez nos spécialistes certifiés, planifiez vos rendez-vous, suivez vos examens et gérez vos ordonnances sur une plateforme numérique unifiée.',
    heroSearchPlaceholder: 'Rechercher un médecin, une spécialité…',
    heroSearchCta: 'Rechercher',
    heroPrimaryCta: 'Prendre Rendez-vous',
    heroSecondaryCta: 'Nos Départements',
    trustBeds: '420+ Lits & Soins Intensifs',
    trustSpecialists: '160+ Médecins Certifiés',
    trustEmergency: 'Urgences 24h/24 et 7j/7',
    trustDigital: 'Dossier Patient Numérique',
    deptEyebrow: 'Pôles d’Excellence',
    deptTitle: 'Des soins spécialisés réunis au même endroit',
    deptAll: 'Voir tous les pôles',
    docEyebrow: 'Équipe Médicale',
    docTitle: 'Des spécialistes engagés pour votre santé',
    docAll: 'Voir l’annuaire complet',
    pkgEyebrow: 'Médecine Préventive',
    pkgTitle: 'Bilans de santé complets',
    faqEyebrow: 'Guide Patient',
    faqTitle: 'Questions fréquentes',
    storiesEyebrow: 'Témoignages',
    storiesTitle: 'La confiance des patients et familles du monde entier',
    contactEyebrow: 'Contact & Accès',
    contactTitle: 'Accueil international et localisation',
    footerTagline:
      'Une excellence clinique fondée sur les preuves pour les soins ambulatoires, hospitaliers et préventifs.',
  },
  hi: {
    emergencyBanner: '24/7 आपातकालीन एवं ट्रॉमा सेवा',
    emergencyNote: 'गंभीर आपात स्थिति में तुरंत अपनी स्थानीय आपातकालीन सेवा को कॉल करें।',
    navHome: 'होम',
    navDoctors: 'डॉक्टर खोजें',
    navDepartments: 'विभाग',
    navAbout: 'हमारे बारे में',
    navContact: 'संपर्क',
    navSignIn: 'पोर्टल लॉगिन',
    navRegister: 'रोगी पंजीकरण',
    heroEyebrow: 'मान्यता प्राप्त मल्टी-स्पेशलिटी केयर',
    heroTitle: 'अंतर्राष्ट्रीय मानकों पर आधारित संवेदनशील चिकित्सा सेवा।',
    heroSubtitle:
      'प्रमाणित विशेषज्ञों से जुड़ें, अपॉइंटमेंट बुक करें, जांच रिपोर्ट और भर्ती देखभाल ट्रैक करें तथा डिजिटल हेल्थ रिकॉर्ड एक ही स्थान पर प्रबंधित करें।',
    heroSearchPlaceholder: 'डॉक्टर, विशेषज्ञता या बीमारी खोजें…',
    heroSearchCta: 'खोजें',
    heroPrimaryCta: 'अपॉइंटमेंट बुक करें',
    heroSecondaryCta: 'विभाग देखें',
    trustBeds: '420+ बेड और आईसीयू',
    trustSpecialists: '160+ प्रमाणित डॉक्टर',
    trustEmergency: '24/7 एम्बुलेंस व ट्रॉमा',
    trustDigital: 'एकीकृत डिजिटल रिकॉर्ड',
    deptEyebrow: 'उत्कृष्टता केंद्र',
    deptTitle: 'एक छत के नीचे विशेष चिकित्सा सेवाएं',
    deptAll: 'सभी विभाग देखें',
    docEyebrow: 'हमारे विशेषज्ञ',
    docTitle: 'आपके स्वास्थ्य के लिए समर्पित अनुभवी डॉक्टर',
    docAll: 'पूरी डायरेक्टरी देखें',
    pkgEyebrow: 'निवारक स्वास्थ्य',
    pkgTitle: 'व्यापक स्वास्थ्य जांच पैकेज',
    faqEyebrow: 'रोगी मार्गदर्शिका',
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    storiesEyebrow: 'रोगी अनुभव',
    storiesTitle: 'दुनिया भर के रोगियों और परिवारों का विश्वास',
    contactEyebrow: 'संपर्क एवं पता',
    contactTitle: 'अंतर्राष्ट्रीय सहायता डेस्क एवं अस्पताल स्थान',
    footerTagline:
      'ओपीडी, आईपीडी, आपातकालीन और निवारक चिकित्सा में साक्ष्य-आधारित उत्कृष्ट स्वास्थ्य सेवा।',
  },
};

const LocaleContext = createContext(null);

export function LocaleProvider({ children }) {
  const [locale, setLocale] = useState(() => {
    const saved = localStorage.getItem('sebasethu-locale');
    return SUPPORTED_LOCALES.some((l) => l.code === saved) ? saved : 'en';
  });

  useEffect(() => {
    localStorage.setItem('sebasethu-locale', locale);
    document.documentElement.lang = locale;
  }, [locale]);

  const currentMeta = useMemo(
    () => SUPPORTED_LOCALES.find((l) => l.code === locale) || SUPPORTED_LOCALES[0],
    [locale],
  );

  const t = (key) => MESSAGES[locale]?.[key] || MESSAGES.en[key] || key;

  const formatCurrency = (amount, currencyOverride) =>
    new Intl.NumberFormat(currentMeta.localeTag, {
      style: 'currency',
      currency: currencyOverride || currentMeta.currency,
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  const formatDate = (value) => {
    if (!value) return '';
    return new Intl.DateTimeFormat(currentMeta.localeTag, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(value));
  };

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      locales: SUPPORTED_LOCALES,
      currentMeta,
      t,
      formatCurrency,
      formatDate,
    }),
    [locale, currentMeta],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used within LocaleProvider');
  }
  return ctx;
}
