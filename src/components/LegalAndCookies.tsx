import React, { useEffect, useState } from 'react';
import {
  Check,
  Cookie,
  FileText,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

// ============================================================================
// TYPES & COOKIE STORAGE UTILITIES
// ============================================================================
export type LegalTab = 'terms' | 'privacy' | 'cookies';

export interface CookiePreferences {
  necessary: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
  version: string;
}

const CONSENT_STORAGE_KEY = 'aurorium_cookie_consent_v1';
const CONSENT_COOKIE_NAME = 'aurorium_consent';
const PREF_LEADERBOARD_KEY = 'aurorium_pref_leaderboard';
const CONSENT_VERSION = '1.0';

function setBrowserCookie(name: string, value: string, maxAgeSeconds: number) {
  if (typeof document === 'undefined') return;
  const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax${secureFlag}`;
}

function deleteBrowserCookie(name: string) {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
}

export function loadCookieConsent(): CookiePreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    if (
      typeof parsed.preferences === 'boolean' &&
      typeof parsed.analytics === 'boolean' &&
      parsed.version === CONSENT_VERSION
    ) {
      return {
        necessary: true,
        preferences: parsed.preferences,
        analytics: parsed.analytics,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
        version: CONSENT_VERSION,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveCookieConsent(
  preferences: boolean,
  analytics: boolean
): CookiePreferences {
  const next: CookiePreferences = {
    necessary: true,
    preferences,
    analytics,
    updatedAt: new Date().toISOString(),
    version: CONSENT_VERSION,
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
      // Strictly necessary first-party consent record (1 year)
      setBrowserCookie(
        CONSENT_COOKIE_NAME,
        JSON.stringify({ n: 1, p: preferences ? 1 : 0, a: analytics ? 1 : 0 }),
        60 * 60 * 24 * 365
      );

      // Actively purge non-essential stored preferences if revoked
      if (!preferences) {
        window.localStorage.removeItem(PREF_LEADERBOARD_KEY);
        deleteBrowserCookie('aurorium_pref_lb');
      }
      if (!analytics) {
        deleteBrowserCookie('aurorium_analytics_sid');
      }
    } catch {
      // Ignore storage quota / private mode restrictions
    }
  }

  return next;
}

export function getSavedLeaderboardPreference(
  consent: CookiePreferences | null
): string | null {
  if (!consent?.preferences || typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(PREF_LEADERBOARD_KEY);
  } catch {
    return null;
  }
}

export function setSavedLeaderboardPreference(
  consent: CookiePreferences | null,
  category: string
) {
  if (!consent?.preferences || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREF_LEADERBOARD_KEY, category);
  } catch {
    // Ignore storage errors
  }
}

// ============================================================================
// LEGAL COPY DATA
// ============================================================================
const LAST_UPDATED = 'November 22, 2026';

const TERMS_SECTIONS = [
  {
    code: '01',
    title: 'Acceptance of Terms',
    body: 'By accessing this website, joining Aurorium Survival (auroriumsmp.atbp.cc / auroriumpe.atbp.cc), or joining Aurorium Lifesteal (aurorium.atbp.fun), you agree to follow these Terms & Conditions and all in-game Server Rules. If you do not agree, please do not use our website or connect to our Minecraft realms.',
  },
  {
    code: '02',
    title: 'Fair Play & Acceptable Use',
    body: 'Aurorium is a skill-based, non-pay-to-win network. You agree not to use hacked clients, X-ray packs, auto-clickers, duplication exploits, lag machines, or alternate accounts to farm hearts, cash, or bounties. Harassment, hate speech, doxxing, and DDoS threats are strictly prohibited across both Minecraft and our linked Discord servers.',
  },
  {
    code: '03',
    title: 'Virtual Items, Economy & Seasonal Resets',
    body: 'All in-game currency, auction house listings, clan balances, items, ranks, and Lifesteal hearts are virtual game data with zero real-world monetary value. They cannot be sold, traded, or exchanged for real-world currency (RWT). To keep gameplay fresh and balanced, Aurorium reserves the right to adjust game mechanics, economy values, or perform seasonal realm resets with advance community notice.',
  },
  {
    code: '04',
    title: 'Player Accounts & Crossplay Access',
    body: 'We support both Minecraft Java Edition and Bedrock Edition (via Geyser & Floodgate). You are solely responsible for maintaining the security of your Mojang, Microsoft, or Xbox Live account. Staff will never ask for your password.',
  },
  {
    code: '05',
    title: 'Moderation, Enforcement & Appeals',
    body: 'Aurorium administrators and moderators reserve the right to mute, kick, wipe stats, or permanently ban any player who violates these terms or disrupts the community. If you believe an enforcement action was made in error, you may submit an appeal through our official Survival or Lifesteal Discord servers.',
  },
  {
    code: '06',
    title: 'Mojang Disclaimer & Limitation of Liability',
    body: 'Aurorium is an independent community Minecraft server network. It is NOT an official Minecraft product and is NOT approved by or associated with Mojang Synergies AB or Microsoft Corporation. All services are provided "as is" without warranties of uninterrupted uptime or permanent data preservation.',
  },
];

const PRIVACY_SECTIONS = [
  {
    code: '01',
    title: 'Information We Collect',
    body: 'When you connect to our Minecraft servers, we automatically process your Minecraft username, UUID, IP address, client platform (Java/Bedrock), gameplay statistics (balances, clan membership, bounties, combat records), and block/chat logs via CoreProtect for anti-grief and security. If you voluntarily link your account using /discord link, we store your Discord User ID alongside your Minecraft UUID. On this website, we only store your cookie consent preferences and optional UI settings.',
  },
  {
    code: '02',
    title: 'How We Use Your Data',
    body: 'We use collected data strictly to operate and secure the Aurorium realms: authenticating Java & Bedrock sessions, running anti-cheat detection (GrimAC), investigating griefing or exploits, enforcing bans, displaying public Season Leaderboards, and syncing Discord chat/roles when linked. We never sell, rent, or trade player data to third parties.',
  },
  {
    code: '03',
    title: 'Cookies & Local Browser Storage',
    body: 'This website minimizes data collection and respects your browser privacy. Strictly necessary storage records your cookie consent choice so we do not repeatedly prompt you. Optional preference and analytics cookies are disabled by default and are never collected unless you explicitly opt in via Cookie Preferences.',
  },
  {
    code: '04',
    title: 'Third-Party Infrastructure & Services',
    body: 'Our network relies on trusted infrastructure partners: ATBP Hosting (game server hosting and databases), Discord (community & DiscordSRV chat bridge), Minotar/Crafatar (public Minecraft player head rendering on leaderboards), and Mojang/Microsoft (account authentication). Each provider processes data under its own privacy policy.',
  },
  {
    code: '05',
    title: 'Data Retention & Your Privacy Rights',
    body: 'Game logs and moderation records are retained as necessary to protect server integrity and enforce bans. You may unlink your Discord account at any time in-game or request information about or deletion of optional community data by contacting server staff via our official Discord servers. Players under 13 (or the minimum digital consent age in their region) should obtain parental permission before participating.',
  },
];

// ============================================================================
// COOKIE CONSENT BANNER
// ============================================================================
interface CookieBannerProps {
  visible: boolean;
  onAcceptAll: () => void;
  onRejectOptional: () => void;
  onOpenCustomize: () => void;
  onOpenLegal: (tab: LegalTab) => void;
}

export function CookieConsentBanner({
  visible,
  onAcceptAll,
  onRejectOptional,
  onOpenCustomize,
  onOpenLegal,
}: CookieBannerProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          key="cookie-consent-banner"
          role="region"
          aria-label="Cookie consent"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-3 inset-x-3 sm:bottom-4 sm:inset-x-4 sm:left-6 sm:right-auto sm:max-w-md z-40 rounded-md border border-white/15 bg-[#0b0e15]/95 backdrop-blur-md p-4 sm:p-5 shadow-2xl safe-pb"
        >
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-sm bg-[#c5a059]/15 border border-[#c5a059]/35 flex items-center justify-center shrink-0 mt-0.5">
              <Cookie className="w-4 h-4 text-[#e6ca85]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-sm font-semibold tracking-wide text-[#f4f1ea]">
                Cookie Preferences
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#9aa2b1] [text-wrap:pretty]">
                We use strictly necessary cookies to remember your settings and optional cookies only with your permission. Read our{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="text-[#e6ca85] hover:text-[#f5dfa3] underline underline-offset-2 cursor-pointer"
                >
                  Privacy Policy
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="text-[#e6ca85] hover:text-[#f5dfa3] underline underline-offset-2 cursor-pointer"
                >
                  Terms
                </button>
                .
              </p>
            </div>
          </div>

          <div className="mt-3.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <button
              type="button"
              onClick={onAcceptAll}
              className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-sm bg-[#c5a059] hover:bg-[#d4b06a] active:scale-[0.98] text-[#07090e] font-display text-xs font-bold tracking-wider uppercase transition-all duration-150 cursor-pointer"
            >
              Accept All
            </button>
            <button
              type="button"
              onClick={onRejectOptional}
              className="w-full sm:w-auto flex-1 inline-flex items-center justify-center px-3.5 py-2 min-h-[40px] rounded-sm border border-white/15 bg-white/[0.03] hover:bg-white/[0.08] active:scale-[0.98] text-[#d7dce6] font-display text-xs font-semibold tracking-wider uppercase transition-all duration-150 cursor-pointer"
            >
              Reject Optional
            </button>
            <button
              type="button"
              onClick={onOpenCustomize}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-sm text-xs font-medium text-[#9aa2b1] hover:text-white hover:bg-white/[0.05] active:scale-[0.98] transition-all duration-150 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Customize</span>
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

// ============================================================================
// LEGAL & COOKIE PREFERENCES DRAWER
// ============================================================================
interface LegalDrawerProps {
  open: boolean;
  activeTab: LegalTab;
  consent: CookiePreferences | null;
  onClose: () => void;
  onChangeTab: (tab: LegalTab) => void;
  onSavePreferences: (preferences: boolean, analytics: boolean) => void;
}

export function LegalDrawer({
  open,
  activeTab,
  consent,
  onClose,
  onChangeTab,
  onSavePreferences,
}: LegalDrawerProps) {
  const [prefToggle, setPrefToggle] = useState<boolean>(
    consent?.preferences ?? false
  );
  const [analyticsToggle, setAnalyticsToggle] = useState<boolean>(
    consent?.analytics ?? false
  );
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setPrefToggle(consent?.preferences ?? false);
    setAnalyticsToggle(consent?.analytics ?? false);
  }, [consent, open]);

  const handleSave = (prefs: boolean, analytics: boolean) => {
    setPrefToggle(prefs);
    setAnalyticsToggle(analytics);
    onSavePreferences(prefs, analytics);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-drawer-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="relative w-full max-w-full sm:max-w-2xl h-full bg-[#0b0e15] border-l border-[#c5a059]/30 flex flex-col shadow-2xl safe-pb"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 sm:py-5 border-b border-white/[0.08]">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <ShieldCheck className="w-5 h-5 text-[#c5a059] shrink-0" />
                <h2
                  id="legal-drawer-title"
                  className="font-display text-base sm:text-xl font-semibold text-[#f4f1ea] truncate"
                >
                  Legal &amp; Privacy Center
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Legal and Privacy Center"
                className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-white/10 text-[#a3aab8] hover:text-white hover:bg-white/[0.05] active:scale-95 transition-all duration-150 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tab Bar */}
            <div
              role="tablist"
              aria-label="Legal and cookie sections"
              className="px-4 sm:px-6 py-2.5 sm:py-3 border-b border-white/[0.08] bg-[#080a0f] flex items-center gap-2 overflow-x-auto no-scrollbar"
            >
              {(
                [
                  { key: 'terms', label: 'Terms & Conditions', icon: FileText },
                  { key: 'privacy', label: 'Privacy Policy', icon: Lock },
                  { key: 'cookies', label: 'Cookie Settings', icon: Cookie },
                ] as const
              ).map(({ key, label, icon: Icon }) => {
                const isActive = activeTab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onChangeTab(key)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] rounded-md text-xs sm:text-sm font-semibold transition-all duration-150 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#c5a059] text-[#07090e] shadow-sm'
                        : 'text-[#9aa2b1] hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-7">
              <AnimatePresence mode="wait">
                {activeTab === 'terms' && (
                  <motion.div
                    key="legal-terms"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6"
                  >
                    <div>
                      <span className="text-xs font-mono uppercase tracking-[0.14em] text-[#e6ca85]">
                        Effective Date: {LAST_UPDATED}
                      </span>
                      <h3 className="mt-1.5 font-display text-xl font-semibold text-[#f4f1ea]">
                        Terms &amp; Conditions
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#9aa2b1] [text-wrap:pretty]">
                        Please read these terms carefully before playing on Aurorium Survival, Aurorium Lifesteal, or interacting with our web services.
                      </p>
                    </div>

                    <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
                      {TERMS_SECTIONS.map((sec) => (
                        <div key={sec.code} className="py-5 flex gap-4">
                          <span className="font-mono text-xs font-semibold text-[#c5a059] tabular-nums pt-1 shrink-0">
                            {sec.code}
                          </span>
                          <div>
                            <h4 className="text-sm font-semibold text-[#f1f2f5]">
                              {sec.title}
                            </h4>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#9aa2b1] [text-wrap:pretty]">
                              {sec.body}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'privacy' && (
                  <motion.div
                    key="legal-privacy"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6"
                  >
                    <div>
                      <span className="text-xs font-mono uppercase tracking-[0.14em] text-[#e6ca85]">
                        Last Updated: {LAST_UPDATED}
                      </span>
                      <h3 className="mt-1.5 font-display text-xl font-semibold text-[#f4f1ea]">
                        Privacy Policy
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#9aa2b1] [text-wrap:pretty]">
                        We respect player privacy. This policy explains what data Aurorium collects across our Minecraft realms and website, and how you stay in control.
                      </p>
                    </div>

                    <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
                      {PRIVACY_SECTIONS.map((sec) => (
                        <div key={sec.code} className="py-5 flex gap-4">
                          <span className="font-mono text-xs font-semibold text-[#c5a059] tabular-nums pt-1 shrink-0">
                            {sec.code}
                          </span>
                          <div>
                            <h4 className="text-sm font-semibold text-[#f1f2f5]">
                              {sec.title}
                            </h4>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#9aa2b1] [text-wrap:pretty]">
                              {sec.body}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 rounded-md bg-[#080a0f] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-xs text-[#9aa2b1] leading-relaxed">
                        Want to change which cookies this website can store?
                      </p>
                      <button
                        type="button"
                        onClick={() => onChangeTab('cookies')}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[36px] rounded-sm border border-[#c5a059]/40 bg-[#c5a059]/10 hover:bg-[#c5a059]/20 text-[#e6ca85] text-xs font-display font-semibold tracking-wider uppercase transition-colors cursor-pointer shrink-0"
                      >
                        <Cookie className="w-3.5 h-3.5" />
                        <span>Manage Cookies</span>
                      </button>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'cookies' && (
                  <motion.div
                    key="legal-cookies"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6"
                  >
                    <div>
                      <span className="text-xs font-mono uppercase tracking-[0.14em] text-[#e6ca85]">
                        Consent Manager · v{CONSENT_VERSION}
                      </span>
                      <h3 className="mt-1.5 font-display text-xl font-semibold text-[#f4f1ea]">
                        Cookie Preferences
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#9aa2b1] [text-wrap:pretty]">
                        Control how Aurorium uses cookies and browser storage. Non-essential cookies remain disabled unless you opt in, and turning them off immediately clears any stored optional data.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {/* Strictly Necessary */}
                      <div className="p-4 rounded-md bg-[#080a0f] border border-white/[0.08]">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold text-[#f1f2f5]">
                              Strictly Necessary Cookies
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-[#9aa2b1] [text-wrap:pretty]">
                              Required for core website functionality and saving your cookie consent decision (<code className="font-mono text-[#e6ca85]">aurorium_consent</code>). Cannot be disabled.
                            </p>
                          </div>
                          <span className="px-2.5 py-1 rounded-sm bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono text-[11px] font-semibold uppercase tracking-wider shrink-0">
                            Always On
                          </span>
                        </div>
                      </div>

                      {/* Functional Preferences */}
                      <div className="p-4 rounded-md bg-[#080a0f] border border-white/[0.08]">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold text-[#f1f2f5]">
                              Functional &amp; UI Preferences
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-[#9aa2b1] [text-wrap:pretty]">
                              Remembers your selected Season Leaderboard tab and interface preferences between visits.
                            </p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={prefToggle}
                            aria-label="Toggle Functional and UI Preferences cookies"
                            onClick={() => setPrefToggle((v) => !v)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0e15] ${
                              prefToggle
                                ? 'bg-[#c5a059]'
                                : 'bg-white/15'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#07090e] shadow-md ring-0 transition duration-200 ease-in-out ${
                                prefToggle ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      {/* Analytics */}
                      <div className="p-4 rounded-md bg-[#080a0f] border border-white/[0.08]">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold text-[#f1f2f5]">
                              Performance &amp; Analytics
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-[#9aa2b1] [text-wrap:pretty]">
                              Allows anonymized aggregate performance metrics so we can keep the site fast on both desktop and mobile devices. No personal tracking or third-party ad networks.
                            </p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={analyticsToggle}
                            aria-label="Toggle Performance and Analytics cookies"
                            onClick={() => setAnalyticsToggle((v) => !v)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a059] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0e15] ${
                              analyticsToggle
                                ? 'bg-[#c5a059]'
                                : 'bg-white/15'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#07090e] shadow-md ring-0 transition duration-200 ease-in-out ${
                                analyticsToggle
                                  ? 'translate-x-5'
                                  : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleSave(prefToggle, analyticsToggle)}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] rounded-sm bg-[#c5a059] hover:bg-[#d4b06a] active:scale-[0.98] text-[#07090e] font-display text-xs font-bold tracking-wider uppercase transition-all duration-150 cursor-pointer"
                      >
                        {savedNotice ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Preferences Saved</span>
                          </>
                        ) : (
                          <span>Save Preferences</span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSave(true, true)}
                        className="inline-flex items-center justify-center px-4 py-2.5 min-h-[42px] rounded-sm border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] active:scale-[0.98] text-[#f1f2f5] font-display text-xs font-semibold tracking-wider uppercase transition-all duration-150 cursor-pointer"
                      >
                        Accept All
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSave(false, false)}
                        className="inline-flex items-center justify-center px-4 py-2.5 min-h-[42px] rounded-sm border border-white/10 text-[#9aa2b1] hover:text-white hover:bg-white/[0.05] active:scale-[0.98] font-display text-xs font-semibold tracking-wider uppercase transition-all duration-150 cursor-pointer"
                      >
                        Reject Optional
                      </button>
                    </div>

                    {consent && (
                      <p className="text-xs font-mono text-[#7c8596]">
                        Current status: Preferences{' '}
                        <span className="text-[#d7dce6]">
                          {consent.preferences ? 'Enabled' : 'Disabled'}
                        </span>{' '}
                        · Analytics{' '}
                        <span className="text-[#d7dce6]">
                          {consent.analytics ? 'Enabled' : 'Disabled'}
                        </span>{' '}
                        · Saved{' '}
                        {new Date(consent.updatedAt).toLocaleDateString()}
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
