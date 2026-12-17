"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type ThemeMode = "light" | "dark" | "system";
export type LanguageCode = "en" | "hi" | "ta" | "es" | "fr" | "de";

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  region: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: "en", label: "English", nativeLabel: "English", region: "Global / US" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी", region: "India" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்", region: "India / SG" },
  { code: "es", label: "Spanish", nativeLabel: "Español", region: "Spain / LATAM" },
  { code: "fr", label: "French", nativeLabel: "Français", region: "France / CA" },
  { code: "de", label: "German", nativeLabel: "Deutsch", region: "Germany / DACH" },
];

const TRANSLATIONS = {
  en: {
    nav_overview: "Overview",
    nav_browse_jobs: "Browse jobs",
    nav_applications: "My Applications",
    nav_profile: "My profile",
    nav_insights: "Insights",
    nav_settings: "Settings",
    workspace_title: "Candidate workspace",
    workspace_subtitle: "Your activity only",
    workspace_badge: "CANDIDATE WORKSPACE",
    search_placeholder: "Search jobs here",
    settings_title: "Settings",
    settings_subtitle:
      "Easily control communications, manage account security, job preferences, blocked companies, devices, privacy, language, and theme.",
    tab_comm_privacy: "Communication and Privacy",
    tab_comm_privacy_desc: "Job alerts, visibility & account status",
    tab_account: "Account settings",
    tab_account_desc: "Your contact information & password",
    tab_security: "Security settings",
    tab_security_desc: "Manage your account security",
    tab_job_prefs: "Job Preferences",
    tab_job_prefs_desc: "Preferred locations & expected salary",
    tab_block_companies: "Block Companies",
    tab_block_companies_desc: "Hide your profile from specific employers",
    tab_devices: "Device management",
    tab_devices_desc: "Manage your active devices and sessions",
    tab_privacy: "Privacy settings",
    tab_privacy_desc: "Data collection, disclosure & cookies",
    tab_appearance: "Language & Theme",
    tab_appearance_desc: "Display language and Light / Dark / System mode",
    badge_new: "New",
    save: "Save",
    cancel: "Cancel",
    customize: "Customize",
    selected: "Selected",
    select: "Select",
    theme_heading: "Appearance & Theme",
    theme_subheading:
      "Choose how Recruitment 360 looks to you. Select a single theme or sync automatically with your system.",
    theme_light: "Light",
    theme_light_desc: "Clean bright surface for daytime focus",
    theme_dark: "Dark",
    theme_dark_desc: "Low-glare dark interface for night comfort",
    theme_system: "System",
    theme_system_desc: "Automatically matches your device setting",
    language_heading: "Language & Region",
    language_subheading:
      "Select your preferred interface language for menus, settings, and job workspace labels.",
    saved_toast: "Preferences updated successfully",
  },
  hi: {
    nav_overview: "अवलोकन",
    nav_browse_jobs: "नौकरियां खोजें",
    nav_applications: "मेरे आवेदन",
    nav_profile: "मेरी प्रोफ़ाइल",
    nav_insights: "इनसाइट्स",
    nav_settings: "सेटिंग्स",
    workspace_title: "कैंडिडेट वर्कस्पेस",
    workspace_subtitle: "केवल आपकी गतिविधि",
    workspace_badge: "कैंडिडेट वर्कस्पेस",
    search_placeholder: "यहाँ नौकरियां खोजें",
    settings_title: "सेटिंग्स",
    settings_subtitle:
      "संचार नियंत्रित करें, खाता सुरक्षा, जॉब प्राथमिकताएं, ब्लॉक की गई कंपनियां, डिवाइस, गोपनीयता, भाषा और थीम प्रबंधित करें।",
    tab_comm_privacy: "संचार और गोपनीयता",
    tab_comm_privacy_desc: "जॉब अलर्ट, दृश्यता और खाता स्थिति",
    tab_account: "खाता सेटिंग्स",
    tab_account_desc: "आपकी संपर्क जानकारी और पासवर्ड",
    tab_security: "सुरक्षा सेटिंग्स",
    tab_security_desc: "अपने खाते की सुरक्षा प्रबंधित करें",
    tab_job_prefs: "नौकरी प्राथमिकताएं",
    tab_job_prefs_desc: "पसंदीदा स्थान और अपेक्षित वेतन",
    tab_block_companies: "कंपनियां ब्लॉक करें",
    tab_block_companies_desc: "चुनिंदा नियोक्ताओं से प्रोफ़ाइल छिपाएं",
    tab_devices: "डिवाइस प्रबंधन",
    tab_devices_desc: "सक्रिय डिवाइस और सत्र प्रबंधित करें",
    tab_privacy: "गोपनीयता सेटिंग्स",
    tab_privacy_desc: "डेटा संग्रह, प्रकटीकरण और कुकीज़",
    tab_appearance: "भाषा और थीम",
    tab_appearance_desc: "प्रदर्शन भाषा और लाइट / डार्क / सिस्टम मोड",
    badge_new: "नया",
    save: "सहेजें",
    cancel: "रद्द करें",
    customize: "कस्टमाइज़ करें",
    selected: "चयनित",
    select: "चुनें",
    theme_heading: "दिखावट और थीम",
    theme_subheading:
      "चुनें कि Recruitment 360 आपको कैसा दिखे। एक थीम चुनें या अपने सिस्टम के साथ सिंक करें।",
    theme_light: "लाइट",
    theme_light_desc: "दिन में काम करने के लिए साफ़ उजला इंटरफ़ेस",
    theme_dark: "डार्क",
    theme_dark_desc: "कम चमक वाला डार्क इंटरफ़ेस",
    theme_system: "सिस्टम",
    theme_system_desc: "आपके डिवाइस की सेटिंग से अपने आप मेल खाता है",
    language_heading: "भाषा और क्षेत्र",
    language_subheading:
      "मेनू, सेटिंग्स और वर्कस्पेस लेबल के लिए अपनी पसंदीदा भाषा चुनें।",
    saved_toast: "प्राथमिकताएं सफलतापूर्वक सहेजी गईं",
  },
  ta: {
    nav_overview: "கண்ணோட்டம்",
    nav_browse_jobs: "வேலைகளைத் தேடு",
    nav_applications: "என் விண்ணப்பங்கள்",
    nav_profile: "என் சுயவிவரம்",
    nav_insights: "புள்ளிவிவரம்",
    nav_settings: "அமைப்புகள்",
    workspace_title: "விண்ணப்பதாரர் பணியிடம்",
    workspace_subtitle: "உங்கள் செயல்பாடு மட்டும்",
    workspace_badge: "விண்ணப்பதாரர் பணியிடம்",
    search_placeholder: "வேலைகளைத் தேடுங்கள்",
    settings_title: "அமைப்புகள்",
    settings_subtitle:
      "தகவல்தொடர்பு, கணக்கு பாதுகாப்பு, வேலை விருப்பங்கள், நிறுவனத் தடை, சாதனங்கள், தனியுரிமை, மொழி மற்றும் தீம் ஆகியவற்றை நிர்வகிக்கவும்.",
    tab_comm_privacy: "தொடர்பு & தனியுரிமை",
    tab_comm_privacy_desc: "வேலை எச்சரிக்கைகள் மற்றும் சுயவிவரத் தெரிவுநிலை",
    tab_account: "கணக்கு அமைப்புகள்",
    tab_account_desc: "தொடர்பு விவரம் மற்றும் கடவுச்சொல்",
    tab_security: "பாதுகாப்பு அமைப்புகள்",
    tab_security_desc: "கணக்கு பாதுகாப்பை நிர்வகிக்கவும்",
    tab_job_prefs: "வேலை விருப்பங்கள்",
    tab_job_prefs_desc: "விருப்ப இடங்கள் மற்றும் எதிர்பார்க்கும் சம்பளம்",
    tab_block_companies: "நிறுவனங்களைத் தடு",
    tab_block_companies_desc: "குறிப்பிட்ட நிறுவனங்களிடமிருந்து மறைக்கவும்",
    tab_devices: "சாதன மேலாண்மை",
    tab_devices_desc: "செயலில் உள்ள சாதனங்கள் மற்றும் அமர்வுகள்",
    tab_privacy: "தனியுரிமை அமைப்புகள்",
    tab_privacy_desc: "தரவு சேகரிப்பு மற்றும் குக்கீகள்",
    tab_appearance: "மொழி & தீம்",
    tab_appearance_desc: "மொழி மற்றும் Light / Dark / System தோற்றம்",
    badge_new: "புதியது",
    save: "சேமி",
    cancel: "ரத்துசெய்",
    customize: "தனிப்பயனாக்கு",
    selected: "தேர்ந்தெடுக்கப்பட்டது",
    select: "தேர்ந்தெடு",
    theme_heading: "தோற்றம் & தீம்",
    theme_subheading:
      "Recruitment 360 தோற்றத்தைத் தேர்ந்தெடுக்கவும். Light, Dark அல்லது System பயன்முறையைப் பயன்படுத்தவும்.",
    theme_light: "ஒளி (Light)",
    theme_light_desc: "பகல் நேரத்திற்கான தெளிவான வெளிச்சத் தோற்றம்",
    theme_dark: "இருள் (Dark)",
    theme_dark_desc: "கண்களுக்கு இதமான இருண்ட தோற்றம்",
    theme_system: "கணினி (System)",
    theme_system_desc: "உங்கள் சாதன அமைப்புடன் தானாக பொருந்தும்",
    language_heading: "மொழி & பகுதி",
    language_subheading:
      "மெனு மற்றும் அமைப்புகளுக்கான உங்கள் விருப்ப மொழியைத் தேர்ந்தெடுக்கவும்.",
    saved_toast: "விருப்பங்கள் வெற்றிகரமாக சேமிக்கப்பட்டன",
  },
  es: {
    nav_overview: "Resumen",
    nav_browse_jobs: "Explorar empleos",
    nav_applications: "Mis postulaciones",
    nav_profile: "Mi perfil",
    nav_insights: "Estadísticas",
    nav_settings: "Configuración",
    workspace_title: "Espacio del candidato",
    workspace_subtitle: "Solo tu actividad",
    workspace_badge: "ESPACIO DEL CANDIDATO",
    search_placeholder: "Buscar empleos aquí",
    settings_title: "Configuración",
    settings_subtitle:
      "Controla tus comunicaciones, seguridad de cuenta, preferencias laborales, empresas bloqueadas, dispositivos, privacidad, idioma y tema.",
    tab_comm_privacy: "Comunicación y privacidad",
    tab_comm_privacy_desc: "Alertas de empleo, visibilidad y estado",
    tab_account: "Configuración de cuenta",
    tab_account_desc: "Tu información de contacto y contraseña",
    tab_security: "Seguridad",
    tab_security_desc: "Administra la seguridad de tu cuenta",
    tab_job_prefs: "Preferencias de empleo",
    tab_job_prefs_desc: "Ubicaciones preferidas y salario esperado",
    tab_block_companies: "Bloquear empresas",
    tab_block_companies_desc: "Oculta tu perfil a empresas específicas",
    tab_devices: "Gestión de dispositivos",
    tab_devices_desc: "Administra tus dispositivos y sesiones activas",
    tab_privacy: "Privacidad",
    tab_privacy_desc: "Recopilación de datos, uso y cookies",
    tab_appearance: "Idioma y tema",
    tab_appearance_desc: "Idioma y modo Claro / Oscuro / Sistema",
    badge_new: "Nuevo",
    save: "Guardar",
    cancel: "Cancelar",
    customize: "Personalizar",
    selected: "Seleccionado",
    select: "Seleccionar",
    theme_heading: "Apariencia y tema",
    theme_subheading:
      "Elige cómo se ve Recruitment 360. Selecciona un tema o sincronízalo con tu sistema.",
    theme_light: "Claro",
    theme_light_desc: "Superficie luminosa para uso diurno",
    theme_dark: "Oscuro",
    theme_dark_desc: "Interfaz oscura de bajo deslumbramiento",
    theme_system: "Sistema",
    theme_system_desc: "Se adapta automáticamente a tu dispositivo",
    language_heading: "Idioma y región",
    language_subheading:
      "Selecciona el idioma preferido de la interfaz para menús y ajustes.",
    saved_toast: "Preferencias actualizadas correctamente",
  },
  fr: {
    nav_overview: "Aperçu",
    nav_browse_jobs: "Parcourir les offres",
    nav_applications: "Mes candidatures",
    nav_profile: "Mon profil",
    nav_insights: "Statistiques",
    nav_settings: "Paramètres",
    workspace_title: "Espace candidat",
    workspace_subtitle: "Votre activité uniquement",
    workspace_badge: "ESPACE CANDIDAT",
    search_placeholder: "Rechercher un emploi",
    settings_title: "Paramètres",
    settings_subtitle:
      "Gérez vos communications, sécurité du compte, préférences d'emploi, entreprises bloquées, appareils, confidentialité, langue et thème.",
    tab_comm_privacy: "Communication et confidentialité",
    tab_comm_privacy_desc: "Alertes emploi, visibilité et statut",
    tab_account: "Paramètres du compte",
    tab_account_desc: "Vos coordonnées et mot de passe",
    tab_security: "Sécurité",
    tab_security_desc: "Gérer la sécurité de votre compte",
    tab_job_prefs: "Préférences d'emploi",
    tab_job_prefs_desc: "Lieux souhaités et salaire attendu",
    tab_block_companies: "Entreprises bloquées",
    tab_block_companies_desc: "Masquer votre profil à certaines entreprises",
    tab_devices: "Gestion des appareils",
    tab_devices_desc: "Gérer vos appareils et sessions actives",
    tab_privacy: "Confidentialité",
    tab_privacy_desc: "Collecte de données et cookies",
    tab_appearance: "Langue et thème",
    tab_appearance_desc: "Langue d'affichage et mode Clair / Sombre / Système",
    badge_new: "Nouveau",
    save: "Enregistrer",
    cancel: "Annuler",
    customize: "Personnaliser",
    selected: "Sélectionné",
    select: "Sélectionner",
    theme_heading: "Apparence et thème",
    theme_subheading:
      "Choisissez l'apparence de Recruitment 360 ou synchronisez avec votre système.",
    theme_light: "Clair",
    theme_light_desc: "Interface lumineuse pour la journée",
    theme_dark: "Sombre",
    theme_dark_desc: "Interface sombre reposante pour les yeux",
    theme_system: "Système",
    theme_system_desc: "Suit automatiquement les réglages de l'appareil",
    language_heading: "Langue et région",
    language_subheading:
      "Choisissez la langue d'affichage des menus et paramètres.",
    saved_toast: "Préférences enregistrées avec succès",
  },
  de: {
    nav_overview: "Übersicht",
    nav_browse_jobs: "Jobs entdecken",
    nav_applications: "Meine Bewerbungen",
    nav_profile: "Mein Profil",
    nav_insights: "Einblicke",
    nav_settings: "Einstellungen",
    workspace_title: "Kandidatenbereich",
    workspace_subtitle: "Nur Ihre Aktivität",
    workspace_badge: "KANDIDATENBEREICH",
    search_placeholder: "Jobs suchen",
    settings_title: "Einstellungen",
    settings_subtitle:
      "Verwalten Sie Kommunikation, Kontosicherheit, Jobpräferenzen, blockierte Unternehmen, Geräte, Datenschutz, Sprache und Design.",
    tab_comm_privacy: "Kommunikation & Datenschutz",
    tab_comm_privacy_desc: "Job-Alerts, Sichtbarkeit & Kontostatus",
    tab_account: "Kontoeinstellungen",
    tab_account_desc: "Kontaktdaten und Passwort",
    tab_security: "Sicherheitseinstellungen",
    tab_security_desc: "Kontosicherheit verwalten",
    tab_job_prefs: "Jobpräferenzen",
    tab_job_prefs_desc: "Bevorzugte Standorte & Gehaltswunsch",
    tab_block_companies: "Unternehmen blockieren",
    tab_block_companies_desc: "Profil vor bestimmten Arbeitgebern verbergen",
    tab_devices: "Geräteverwaltung",
    tab_devices_desc: "Aktive Geräte und Sitzungen verwalten",
    tab_privacy: "Datenschutzeinstellungen",
    tab_privacy_desc: "Datenerfassung, Nutzung & Cookies",
    tab_appearance: "Sprache & Design",
    tab_appearance_desc: "Anzeigesprache und Hell / Dunkel / System",
    badge_new: "Neu",
    save: "Speichern",
    cancel: "Abbrechen",
    customize: "Anpassen",
    selected: "Ausgewählt",
    select: "Auswählen",
    theme_heading: "Erscheinungsbild & Design",
    theme_subheading:
      "Wählen Sie das Design für Recruitment 360 oder übernehmen Sie Ihre Systemeinstellung.",
    theme_light: "Hell",
    theme_light_desc: "Klares helles Design für den Tag",
    theme_dark: "Dunkel",
    theme_dark_desc: "Augenschonendes dunkles Design",
    theme_system: "System",
    theme_system_desc: "Passt sich automatisch Ihrem Gerät an",
    language_heading: "Sprache & Region",
    language_subheading:
      "Wählen Sie Ihre bevorzugte Sprache für Menüs und Einstellungen.",
    saved_toast: "Einstellungen erfolgreich gespeichert",
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;

interface PreferencesContextValue {
  theme: ThemeMode;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: ThemeMode) => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: TranslationKey) => string;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

const THEME_STORAGE_KEY = "rm360_theme";
const LANG_STORAGE_KEY = "rm360_language";
const PREFS_EVENT = "rm360:preferences-change";

function subscribePrefs(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(PREFS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(PREFS_EVENT, callback);
  };
}

function getThemeSnapshot(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark" || saved === "system") {
      return saved;
    }
  } catch {
    // Ignore storage failures
  }
  return "light";
}

function getLangSnapshot(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY) as LanguageCode | null;
    if (saved && saved in TRANSLATIONS) {
      return saved;
    }
  } catch {
    // Ignore storage failures
  }
  return "en";
}

function subscribeSystemDark(callback: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getSystemDarkSnapshot(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore<ThemeMode>(
    subscribePrefs,
    getThemeSnapshot,
    () => "light"
  );
  const language = useSyncExternalStore<LanguageCode>(
    subscribePrefs,
    getLangSnapshot,
    () => "en"
  );
  const systemDark = useSyncExternalStore<boolean>(
    subscribeSystemDark,
    getSystemDarkSnapshot,
    () => false
  );

  const resolvedTheme: "light" | "dark" =
    theme === "system" ? (systemDark ? "dark" : "light") : theme;

  // Apply .dark class and lang attribute to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === "dark") {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    }
  }, [resolvedTheme]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setTheme = useCallback((next: ThemeMode) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
      window.dispatchEvent(new Event(PREFS_EVENT));
    } catch {
      // Ignore storage failures
    }
  }, []);

  const setLanguage = useCallback((next: LanguageCode) => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
      window.dispatchEvent(new Event(PREFS_EVENT));
    } catch {
      // Ignore storage failures
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey) => {
      return TRANSLATIONS[language]?.[key] ?? TRANSLATIONS.en[key];
    },
    [language]
  );

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, language, setLanguage, t }),
    [theme, resolvedTheme, setTheme, language, setLanguage, t]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }
  return ctx;
}
