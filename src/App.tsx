import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Coins,
  Compass,
  Copy,
  Crosshair,
  Crown,
  Flame,
  Gamepad2,
  Heart,
  Menu,
  MessageSquare,
  Package,
  Scale,
  ScrollText,
  Shield,
  ShieldCheck,
  Sparkles,
  Swords,
  Terminal,
  Users,
  X,
} from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import ScrollVideoBackground from './components/ScrollVideoBackground';
import AuroriumWiki from './components/AuroriumWiki';
import leaderboardData from './data/leaderboards.json';
import {
  CookieConsentBanner,
  LegalDrawer,
  getSavedLeaderboardPreference,
  loadCookieConsent,
  saveCookieConsent,
  setSavedLeaderboardPreference,
  type CookiePreferences,
  type LegalTab,
} from './components/LegalAndCookies';

// ============================================================================
// ASSETS
// ============================================================================
const SURVIVAL_IMAGE = '/src/assets/images/realm_survival_bastion_1795266474614.jpg';
const LIFESTEAL_IMAGE = '/src/assets/images/realm_lifesteal_sanctum_1795266475394.jpg';

// ============================================================================
// TYPES
// ============================================================================
type RealmKey = 'survival' | 'lifesteal';
type SurvivalCategory = 'richest' | 'clans' | 'bounties';
type WikiTab = 'rules' | 'survival' | 'lifesteal';

interface LeaderboardEntry {
  rank: number;
  name: string;
  avatarUser: string;
  secondaryLabel: string;
  metricDisplay: string;
  subMetric: string;
}

// ============================================================================
// LEADERBOARD DATA (SEASON 2 — AUTO-SYNCED WEEKLY VIA src/data/leaderboards.json)
// ============================================================================
const SURVIVAL_LEADERBOARDS: Record<
  SurvivalCategory,
  {
    label: string;
    metricHeader: string;
    secondaryHeader: string;
    entries: LeaderboardEntry[];
  }
> = leaderboardData.boards;

const LEADERBOARDS_LAST_UPDATED = new Date(leaderboardData.lastUpdated).toLocaleDateString(
  'en-US',
  { month: 'short', day: 'numeric', year: 'numeric' }
);

function getNextMonday5PmPhtMs(nowMs: number): number {
  const PHT_OFFSET_MS = 8 * 60 * 60 * 1000;
  const pht = new Date(nowMs + PHT_OFFSET_MS);
  const phtDay = pht.getUTCDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
  let daysUntilMonday = (1 - phtDay + 7) % 7;
  if (daysUntilMonday === 0 && pht.getUTCHours() >= 17) {
    daysUntilMonday = 7;
  }
  return Date.UTC(
    pht.getUTCFullYear(),
    pht.getUTCMonth(),
    pht.getUTCDate() + daysUntilMonday,
    9, // 09:00 UTC = 17:00 (5:00 PM) PHT
    0,
    0,
    0
  );
}

function RankingsCountdown() {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const targetMs = getNextMonday5PmPhtMs(nowMs);
  const diffSec = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;

  const units = [
    { label: 'Days', value: String(days).padStart(2, '0') },
    { label: 'Hours', value: String(hours).padStart(2, '0') },
    { label: 'Minutes', value: String(minutes).padStart(2, '0') },
    { label: 'Seconds', value: String(seconds).padStart(2, '0') },
  ];

  return (
    <div className="mt-10 relative rounded-sm border border-[#c5a059]/35 bg-[#0c0f16]/95 backdrop-blur-md px-5 py-10 sm:px-10 sm:py-14 text-center overflow-hidden shadow-2xl">
      <div
        className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#c5a059] to-transparent"
        aria-hidden="true"
      />
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#c5a059]/40 bg-[#c5a059]/10 text-[#e6ca85] text-[11px] font-display font-semibold tracking-[0.2em] uppercase">
        <Clock className="w-3.5 h-3.5 text-[#e6ca85]" />
        <span>Aurorium Rework Launch</span>
      </div>

      <h3 className="mt-5 font-display text-2xl sm:text-3xl font-semibold text-[#f4f1ea] tracking-wide">
        Aurorium Rework Drops Monday at 5:00 PM
      </h3>
      <p className="mt-2.5 max-w-xl mx-auto text-xs sm:text-sm text-[#9aa2b1] leading-relaxed [text-wrap:pretty]">
        The realm is getting a full rework—and the race for the top starts from zero. Jump in when
        the gates open to claim the first #1 spot on The Richest, Top Clans, and Most Wanted
        leaderboards.
      </p>

      <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-xl mx-auto">
        {units.map(({ label, value }) => (
          <div
            key={label}
            className="rounded-sm border border-[#c5a059]/25 bg-[#080b10]/95 py-4 sm:py-5 px-3 shadow-inner"
          >
            <div className="font-mono text-3xl sm:text-4xl font-bold tabular-nums text-[#e6ca85] leading-none">
              {value}
            </div>
            <div className="mt-2 font-display text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a93a5]">
              {label}
            </div>
          </div>
        ))}
      </div>

      <p className="mt-7 font-mono text-[11px] uppercase tracking-wider text-[#7c8596]">
        Rework Goes Live · Monday, 5:00 PM PHT (UTC+8)
      </p>
    </div>
  );
}

// ============================================================================
// WIKI & RULES CONTENT
// ============================================================================
const GENERAL_RULES = [
  {
    code: '01',
    title: 'No Cheats, Hacks, or Unfair Mods',
    detail:
      'KillAura, X-Ray, reach, auto-totem, and crystal macros will get you banned immediately. FPS boosters (Sodium, OptiFine) and standard cosmetic mods are totally fine.',
  },
  {
    code: '02',
    title: 'No Exploits or Duping',
    detail:
      'Do not abuse glitches, item duplication bugs, or server lag exploits. If you find a bug, report it on our Discord to receive special in-game rewards.',
  },
  {
    code: '03',
    title: 'Keep Rivalries Inside the Game',
    detail:
      'PvP, raids, and clan rivalries are what make Minecraft fun. However, real-world threats, doxxing, DDoS attacks, and hate speech result in a permanent ban.',
  },
  {
    code: '04',
    title: 'No Alt Accounts for Kills',
    detail:
      'Do not kill your own alternate accounts to get free hearts or farm bounties. Players caught boosting will have their stats and items wiped.',
  },
];

const SURVIVAL_COMMAND_CATEGORIES = [
  {
    category: 'Clans & Guilds (GUI)',
    tag: 'BetterTeamGUI',
    icon: Shield,
    commands: [
      { cmd: '/team', desc: 'Open the interactive Clan GUI (works on Java & Bedrock) to create, invite, manage members, homes, treasury, and storage.' },
      { cmd: '/team create <name>', desc: 'Found a new clan with a random faction color.' },
      { cmd: '/team invite <player>', desc: 'Send an invitation to a player to join your clan.' },
      { cmd: '/team join <name>', desc: 'Accept an invite and join the clan.' },
      { cmd: '/team leave', desc: 'Leave your current clan.' },
      { cmd: '/team sethome', desc: 'Save a shared base waypoint for all clan members.' },
      { cmd: '/team home', desc: 'Teleport to your clan\'s shared base.' },
      { cmd: '/team chat', desc: 'Toggle private clan chat mode (or use /tc).' },
      { cmd: '/team deposit <amount>', desc: 'Deposit cash into the shared clan treasury.' },
      { cmd: '/team echest', desc: 'Open the shared clan storage chest.' },
      { cmd: '/team pvp', desc: 'Toggle friendly fire between clan members.' },
      { cmd: '/team info [name]', desc: 'View clan roster, score, level, and rank.' },
    ],
  },
  {
    category: 'Shadow Arena (GUI & Kits)',
    tag: 'AuroriumArena',
    icon: Swords,
    commands: [
      { cmd: '/shadowpvp', desc: 'Open the Shadow Arena GUI to choose Ranked, Practice, or Wager duels and pick your kit (aliases: /shadowduel, /blindpvp).' },
      { cmd: '/shadowpvp ranked [mace|sword]', desc: 'Queue for competitive Elo matchmaking with disguised identities using the Mace & Spear or Pure Sword kit.' },
      { cmd: '/shadowpvp practice [mace|sword]', desc: 'Queue for a free unranked 1v1 mystery duel with zero Elo or money risk (alias: /shadowpvp queue).' },
      { cmd: '/shadowpvp wager [amount] [mace|sword]', desc: 'Open the Wager GUI ($500–$10k presets or custom bet) or queue directly—winner takes 2x in escrow.' },
      { cmd: '/shadowpvp spectate', desc: 'Spectate an ongoing Shadow Arena duel live (alias: /shadowpvp spec).' },
      { cmd: '/shadowpvp leave', desc: 'Leave the matchmaking queue or stop spectating.' },
      { cmd: '/shadowpvp stats', desc: 'Check your Elo rating, wins, losses, win streak, and total wager earnings.' },
    ],
  },
  {
    category: 'Relics & Starter Kit (GUI)',
    tag: 'AuroriumRelics',
    icon: Crown,
    commands: [
      { cmd: '/starter', desc: 'Claim your one-time Iron Starter Kit right when you join (aliases: /kit, /starterkit).' },
      { cmd: '/au', desc: 'Open the Aurorium Relics GUI to inspect server relics and live info.' },
      { cmd: '/relics', desc: 'View all 1-of-1 Server Relics (Mace, Riftblade, Echo Horn, Umbra), their abilities, cooldowns, and current holders.' },
      { cmd: '/events', desc: 'View active wilderness bosses and dynamic world events.' },
    ],
  },
  {
    category: 'Economy & Trading (GUI)',
    tag: 'ExcellentEconomy & AH',
    icon: Coins,
    commands: [
      { cmd: '/shop', desc: 'Open the server merchant Shop GUI to buy and sell resources.' },
      { cmd: '/ah', desc: 'Open the global player Auction House GUI.' },
      { cmd: '/ah sell <price>', desc: 'Hold an item in hand and list it for sale on /ah.' },
      { cmd: '/ah expired', desc: 'View and collect your unsold or expired auction items.' },
      { cmd: '/bal', desc: 'Check your current account cash balance (alias: /balance).' },
      { cmd: '/baltop', desc: 'View the richest players on the server.' },
      { cmd: '/pay <player> <amount>', desc: 'Transfer money directly to another player.' },
    ],
  },
  {
    category: 'Bounties & Contracts',
    tag: 'AuroriumBounties',
    icon: Crosshair,
    commands: [
      { cmd: '/bounty place <player> <amount> [reason]', desc: 'Place a staff-verified cash bounty contract (min $100, posted to Discord; aliases: /bounties, /b).' },
      { cmd: '/bounty list', desc: 'View all active bounty contracts and rewards.' },
      { cmd: '/bounty check <player>', desc: 'Check if a specific player currently has an active bounty.' },
      { cmd: '/bounty cancel', desc: 'Cancel an active bounty you placed.' },
    ],
  },
  {
    category: 'Teleportation & Homes (GUI)',
    tag: 'DrTeleport',
    icon: Compass,
    commands: [
      { cmd: '/homes', desc: 'Open the Homes GUI to view, teleport to, and manage your saved waypoints (up to 5 homes).' },
      { cmd: '/sethome <name>', desc: 'Save a private waypoint at your current location.' },
      { cmd: '/home <name>', desc: 'Teleport to one of your saved home locations.' },
      { cmd: '/delhome <name>', desc: 'Delete a saved home waypoint.' },
      { cmd: '/spawn', desc: 'Teleport directly back to the server spawn sanctuary.' },
      { cmd: '/tpa <player>', desc: 'Send a teleport request to another player.' },
      { cmd: '/tpahere <player>', desc: 'Request another player to teleport to your position.' },
      { cmd: '/tpaccept', desc: 'Accept an incoming teleport request.' },
      { cmd: '/tpdeny', desc: 'Reject an incoming teleport request.' },
    ],
  },
  {
    category: 'Chat & Social',
    tag: 'Discord & Items',
    icon: MessageSquare,
    commands: [
      { cmd: '/msg <player> <text>', desc: 'Send a private whisper to another player.' },
      { cmd: '/r <text>', desc: 'Quick reply to the last direct message.' },
      { cmd: '/discord link', desc: 'Link your Minecraft account with Discord for perks.' },
      { cmd: '[item]', desc: 'Type in chat to showcase the item in your hand.' },
      { cmd: '[inv]', desc: 'Type in chat to showcase your current player inventory.' },
      { cmd: '[ec]', desc: 'Type in chat to showcase your ender chest contents.' },
      { cmd: '/ignore <player>', desc: 'Block direct messages and chat from an annoying player.' },
    ],
  },
  {
    category: 'Emotes & Poses',
    tag: 'GSit & Cosmetics',
    icon: Sparkles,
    commands: [
      { cmd: '/sit', desc: 'Sit down on stairs, slabs, or anywhere on the ground.' },
      { cmd: '/lay', desc: 'Lie down on your back.' },
      { cmd: '/bellyflop', desc: 'Lie flat face-down on your stomach.' },
      { cmd: '/legsup', desc: 'Lie down with your legs resting up in the air.' },
      { cmd: '/spin', desc: 'Spin around playfully in place.' },
      { cmd: '/crawl', desc: 'Crawl through tight 1-block spaces.' },
      { cmd: '/skin set <username>', desc: 'Change your player skin to any Minecraft username.' },
      { cmd: '/skin clear', desc: 'Reset your skin back to your original default.' },
    ],
  },
  {
    category: 'Utilities & Survival QoL',
    tag: 'Graves, Villagers & QoL',
    icon: Package,
    commands: [
      { cmd: '/giveup', desc: 'Skip the 3-minute Ghost Revive timer and respawn at your bed immediately (your grave keeps loot for 10 minutes).' },
      { cmd: 'Right-Click (Bucket)', desc: 'Right-click any Villager, Wandering Trader, or Zombie Villager with an empty bucket to scoop them up with all trades and discounts preserved.' },
      { cmd: 'Sneak + Mine', desc: 'Hold Shift (sneak) while mining ores with VeinMiner to break the entire ore vein at once.' },
      { cmd: '/register & /login', desc: 'Secure your account on first join using SparkLogin so nobody can access your profile.' },
    ],
  },
];

const SURVIVAL_PLAY_TIPS = [
  {
    step: '01',
    title: 'Claim Your Starter Kit & Hide Your Base',
    tip: 'Register with /register on join, run /starter for your one-time Iron Starter Kit, then travel far from spawn before building. Manage up to 5 waypoints in the /homes GUI and stash valuables in your expanded Bigger Ender Chest.',
  },
  {
    step: '02',
    title: 'Use Built-In GUIs for Everything',
    tip: 'No need to memorize every subcommand—run /team for the Clan GUI, /shadowpvp for the Arena & Kit Selector GUI, /au for the Relics GUI, /homes for Homes, /shop for the Server Market, and /ah for the Auction House.',
  },
  {
    step: '03',
    title: 'Master Shadow Arena Kits & Wagers',
    tip: 'Fight disguised 1v1s in /shadowpvp across Ranked (Elo), Practice (free), or Wager (2x payout) modes. Pick between Mace & Spear (Density III Mace, Sharp IV Lunge II Spear, 32 Wind Charges, 1 Totem) or Pure Sword (Sharp V Sword, Healing II & Speed II, no totems or shield stalling).',
  },
  {
    step: '04',
    title: 'Graves & 3-Minute Teammate Revives',
    tip: 'Dying starts a 3-minute Ghost Revive window—teammates can punch your gravestone 3 times to revive you on the spot. Type /giveup to respawn at your bed immediately; your tombstone holds your loot safely for 10 minutes.',
  },
  {
    step: '05',
    title: 'Hunt 1-of-1 Relics & Auto-Bounties',
    tip: 'Check /relics to track the 1-of-1 Mace, Riftblade, Echo Horn, and Umbra—holding one triggers a live Manhunt with coordinate leaks. Rack up PvP kills and Auto-Bounties scale from Wanted ($100k) to Notorious ($350k) and Public Enemy ($1M).',
  },
  {
    step: '06',
    title: 'Smart Farming, Villagers & Crossplay Voice',
    tip: 'Hold Shift while mining ores (VeinMiner), scoop Villagers with an empty bucket (unlimited trades + anti-inflation), and stack SmartSpawners. Java & Bedrock (Port 19304) share Simple Voice Chat proximity audio; Nether & End unlock via progression events.',
  },
];

// ============================================================================
// HELPER COMPONENTS
// ============================================================================
function PlayerAvatar({
  username,
  size = 48,
  accent = 'crimson',
  className = '',
}: {
  username: string;
  size?: number;
  accent?: 'amber' | 'crimson' | 'neutral';
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [username]);

  const fallbackPalette =
    accent === 'crimson'
      ? 'bg-[#1c1014] text-[#f87171] border-red-500/30'
      : accent === 'amber'
        ? 'bg-[#1b160e] text-[#f0b95b] border-[#d99b38]/30'
        : 'bg-[#141822] text-[#c7cdd8] border-white/10';

  const cleanUsername = username.replace(/^\./, '');

  if (failed || !cleanUsername) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex items-center justify-center rounded-md border font-display font-bold select-none shrink-0 ${fallbackPalette} ${className}`}
        aria-label={`${username || 'Clan'} emblem`}
      >
        {cleanUsername ? (
          <span style={{ fontSize: Math.max(12, Math.round(size * 0.36)) }}>
            {cleanUsername.slice(0, 2).toUpperCase()}
          </span>
        ) : (
          <Shield style={{ width: Math.round(size * 0.48), height: Math.round(size * 0.48) }} />
        )}
      </div>
    );
  }

  return (
    <img
      src={`https://mc-heads.net/avatar/${encodeURIComponent(cleanUsername)}/80`}
      alt={`${username} avatar`}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`pixel-avatar rounded-md object-cover bg-[#11151f] shrink-0 ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

function RealmArtwork({
  src,
  alt,
  accent,
  title,
}: {
  src: string;
  alt: string;
  accent: 'amber' | 'crimson';
  title: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`relative h-52 sm:h-56 w-full flex flex-col items-center justify-center border-b border-white/[0.06] ${
          accent === 'amber'
            ? 'bg-gradient-to-br from-[#1b150c] via-[#101218] to-[#0a0c12]'
            : 'bg-gradient-to-br from-[#200c11] via-[#101218] to-[#0a0c12]'
        }`}
      >
        {accent === 'amber' ? (
          <Crown className="w-8 h-8 text-[#d99b38]/60 mb-2" />
        ) : (
          <Heart className="w-8 h-8 text-[#ef4444]/60 mb-2" />
        )}
        <span className="font-display text-sm tracking-wider text-white/60">{title}</span>
      </div>
    );
  }

  return (
    <div className="relative h-52 sm:h-56 w-full overflow-hidden border-b border-white/[0.06] bg-[#0b0e15]">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d1017] via-[#0d1017]/35 to-transparent"
        aria-hidden="true"
      />
    </div>
  );
}

// ============================================================================
// MAIN APPLICATION
// ============================================================================
export default function App() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [cookieConsent, setCookieConsent] = useState<CookiePreferences | null>(() => loadCookieConsent());
  const [legalOpen, setLegalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalTab>('terms');
  const [survivalCategory, setSurvivalCategory] = useState<SurvivalCategory>(() => {
    const initialConsent = loadCookieConsent();
    const saved = getSavedLeaderboardPreference(initialConsent);
    if (saved === 'richest' || saved === 'clans' || saved === 'bounties') {
      return saved;
    }
    return 'richest';
  });
  const [survivalCommandCategory, setSurvivalCommandCategory] = useState<string>('all');
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['Clans & Guilds (GUI)']);
  const [wikiOpen, setWikiOpen] = useState(false);
  const [wikiTab, setWikiTab] = useState<WikiTab>('rules');
  const [fullWikiOpen, setFullWikiOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Scroll Progress Hooks
  const { scrollY, scrollYProgress } = useScroll();

  // Hero Section Parallax & Fade-out transition as the camera approaches the bridge
  const heroY = useTransform(scrollY, [0, 500], [0, 160]);
  const heroOpacity = useTransform(scrollY, [0, 360], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 500], [1, 0.94]);
  const heroCueOpacity = useTransform(scrollY, [0, 140], [1, 0]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const anyOverlayOpen = wikiOpen || fullWikiOpen || mobileMenuOpen || legalOpen;
    if (!anyOverlayOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setWikiOpen(false);
        setFullWikiOpen(false);
        setMobileMenuOpen(false);
        setLegalOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [wikiOpen, fullWikiOpen, mobileMenuOpen, legalOpen]);

  useEffect(() => {
    setSavedLeaderboardPreference(cookieConsent, survivalCategory);
  }, [cookieConsent, survivalCategory]);

  const handleSaveCookieConsent = (preferences: boolean, analytics: boolean) => {
    const updated = saveCookieConsent(preferences, analytics);
    setCookieConsent(updated);
    if (preferences) {
      setSavedLeaderboardPreference(updated, survivalCategory);
    }
  };

  const openLegal = (tab: LegalTab) => {
    setLegalTab(tab);
    setLegalOpen(true);
    setWikiOpen(false);
    setMobileMenuOpen(false);
  };

  const copyToClipboard = (text: string, id: string) => {
    const fallbackCopy = () => {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current));
    }, 2400);
  };

  const openWiki = (tab: WikiTab) => {
    setWikiTab(tab);
    setWikiOpen(true);
    setMobileMenuOpen(false);
  };

  const toggleCategory = (category: string) => {
    setExpandedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    );
  };

  const handleCategoryPillClick = (catName: string) => {
    setSurvivalCommandCategory(catName);
    if (catName !== 'all' && !expandedCategories.includes(catName)) {
      setExpandedCategories((prev) => [...prev, catName]);
    }
  };

  const currentBoard = SURVIVAL_LEADERBOARDS[survivalCategory];

  const podiumTopThree = currentBoard.entries.slice(0, 3);
  const podiumOrder = [podiumTopThree[1], podiumTopThree[0], podiumTopThree[2]];

  return (
    <div className="relative min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-[#06070a] text-[#f1f2f5] font-sans selection:bg-red-500/40 selection:text-white">
      {/* 1. Cinematic Scroll-Driven Video Background (Camera moves across bridge to castle gates) */}
      <ScrollVideoBackground />

      {/* 2. Top Scroll Progress Line */}
      <motion.div
        style={{ scaleX: scrollYProgress, transformOrigin: '0%' }}
        className="fixed top-0 inset-x-0 h-[2.5px] bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 z-50 pointer-events-none"
        aria-hidden="true"
      />

      {/* =====================================================================
          STICKY NAVIGATION
      ===================================================================== */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
          scrolled
            ? 'bg-[#07090e]/95 backdrop-blur-md border-b border-red-500/20'
            : 'bg-gradient-to-b from-[#07090e]/90 to-transparent border-b border-transparent'
        }`}
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4 sm:gap-8">
          {/* Brand Wordmark */}
          <a
            href="#top"
            className="font-display text-xl sm:text-2xl font-bold tracking-[0.24em] sm:tracking-[0.28em] text-[#f4f1ea] hover:text-[#ef4444] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-sm"
          >
            AURORIUM
          </a>

          {/* Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-[0.14em] text-[#a3aab8]"
          >
            <a
              href="#about"
              className="hover:text-[#f4f1ea] transition-colors py-1 border-b border-transparent hover:border-red-500/60 whitespace-nowrap shrink-0"
            >
              About
            </a>
            <a
              href="#servers"
              className="hover:text-[#f4f1ea] transition-colors py-1 border-b border-transparent hover:border-red-500/60 whitespace-nowrap shrink-0"
            >
              How to Join
            </a>
            <a
              href="#rankings"
              className="hover:text-[#f4f1ea] transition-colors py-1 border-b border-transparent hover:border-red-500/60 whitespace-nowrap shrink-0"
            >
              Leaderboards
            </a>
            <button
              type="button"
              onClick={() => openWiki('rules')}
              className="hover:text-[#f4f1ea] transition-colors py-1 border-b border-transparent hover:border-red-500/60 whitespace-nowrap shrink-0 cursor-pointer uppercase tracking-[0.14em]"
            >
              Rules
            </button>
            <button
              type="button"
              onClick={() => setFullWikiOpen(true)}
              className="text-[#e6ca85] hover:text-[#f5dfa3] transition-colors py-1 border-b border-transparent hover:border-[#c5a059]/70 whitespace-nowrap shrink-0 cursor-pointer uppercase tracking-[0.14em]"
            >
              Wiki
            </button>
          </nav>

          {/* Mobile Menu Trigger */}
          <div className="flex md:hidden items-center shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex items-center justify-center w-11 h-11 rounded-sm border border-red-500/30 bg-[#0d1017]/80 text-[#f1f2f5] hover:bg-[#161b26] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-[#ef4444]" /> : <Menu className="w-5 h-5 text-[#ef4444]" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-drawer"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 md:hidden bg-[#07090e]/95 backdrop-blur-md flex flex-col safe-pb"
            style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
          >
            <div className="h-16 px-4 flex items-center justify-between border-b border-red-500/20">
              <span className="font-display text-lg font-bold tracking-[0.22em] text-[#f4f1ea]">
                AURORIUM
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center w-11 h-11 rounded-md border border-white/10 text-[#f1f2f5] hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex flex-col p-6 gap-2 text-lg font-medium">
              {[
                { label: 'About', href: '#about' },
                { label: 'How to Join', href: '#servers' },
                { label: 'Leaderboards', href: '#rankings' },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 border-b border-white/[0.06] text-[#d7dce6] hover:text-white transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => openWiki('rules')}
                className="py-3.5 border-b border-white/[0.06] text-left text-[#d7dce6] hover:text-white transition-colors cursor-pointer"
              >
                Rules &amp; Commands
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setFullWikiOpen(true);
                }}
                className="py-3.5 border-b border-white/[0.06] text-left text-[#e6ca85] hover:text-[#f5dfa3] transition-colors cursor-pointer font-semibold"
              >
                Official Wiki
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          PHASE 1: HERO (WIDE CITADEL SHOT UNDER BLOOD AURORA)
          Transition: Starts fully visible, floats & fades out as user crosses bridge
      ===================================================================== */}
      <section
        id="top"
        className="relative z-10 min-h-[100dvh] flex flex-col items-center justify-center px-4 sm:px-6 text-center overflow-hidden"
      >
        <motion.div
          style={{ y: heroY, opacity: heroOpacity, scale: heroScale }}
          className="relative z-10 max-w-4xl mx-auto pt-16 sm:pt-20 will-change-transform px-2"
        >
          <h1
            className="font-display font-bold tracking-[0.12em] sm:tracking-[0.22em] text-[#f8f5ee] leading-[1.06] drop-shadow-[0_16px_50px_rgba(0,0,0,0.95)] max-w-full"
            style={{ fontSize: 'clamp(2.3rem, 11vw, 6.8rem)' }}
          >
            AURORIUM
          </h1>

          <div className="w-16 sm:w-20 h-0.5 bg-gradient-to-r from-transparent via-[#ef4444] to-transparent mx-auto my-5 sm:my-7" />

          <p className="max-w-2xl mx-auto text-sm sm:text-lg md:text-xl leading-[1.7] text-[#e2e8f0] font-normal [text-wrap:pretty]">
            Real Minecraft PvP and survival with zero pay-to-win. Steal hearts in Lifesteal or build your clan in Survival. PC, mobile, and console all play together.
          </p>
        </motion.div>

        {/* Scroll Cue (Fades on initial scroll) */}
        <motion.a
          style={{ opacity: heroCueOpacity }}
          href="#about"
          aria-label="Scroll down to cross the bridge"
          className="absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 z-10 group inline-flex flex-col items-center gap-2 text-[#a3aab8] hover:text-[#ef4444] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-md px-3 py-2"
        >
          <span className="text-[10px] sm:text-[11px] tracking-[0.22em] uppercase font-semibold text-[#8e98aa] group-hover:text-[#ef4444] transition-colors whitespace-nowrap">
            Scroll to Enter
          </span>
          <span className="flex flex-col items-center">
            <span className="w-px h-6 sm:h-8 bg-gradient-to-b from-white/10 to-[#ef4444] group-hover:from-red-500/40 transition-colors" />
            <ChevronDown className="w-3.5 h-3.5 -mt-1 text-[#ef4444] transition-transform duration-200 group-hover:translate-y-1" />
          </span>
        </motion.a>
      </section>

      <main className="relative z-10">
        {/* =====================================================================
            PHASE 2: ABOUT AURORIUM (CROSSING THE STONE BRIDGE)
            Transition: Smooth fade and rise as camera flies along the bridge
        ===================================================================== */}
        <section id="about" className="py-16 sm:py-28 lg:py-36 border-t border-red-500/20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
              {/* Left Column Narrative */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5"
              >
                <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#c7cdd8] py-1.5 px-3 rounded-sm bg-[#12151f]/90 border border-white/10 backdrop-blur-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
                  <span>Season 2 Live</span>
                  <span className="text-white/25" aria-hidden="true">·</span>
                  <span className="text-[#9aa2b1]">Java &amp; Bedrock</span>
                </div>

                <h2 className="mt-5 font-display text-2xl sm:text-4xl font-semibold tracking-wide text-[#f4f1ea] leading-[1.2]">
                  No paid ranks. No unfair kits. Just pure skill.
                </h2>

                <p className="mt-5 sm:mt-6 text-sm sm:text-base leading-[1.8] text-[#a3aab8] font-normal [text-wrap:pretty]">
                  We built Aurorium for players who are tired of servers where whoever spends money wins every fight. Here, every weapon, heart, and coin is earned through actual gameplay. Win fights with skill, build wealth through trade, and play with friends on any device.
                </p>

                <div className="mt-7 sm:mt-8 pt-5 sm:pt-6 border-t border-white/[0.08] flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-2 text-[11px] sm:text-xs tracking-wider uppercase font-mono text-[#8a93a5]">
                  <span>Java &amp; Bedrock Crossplay</span>
                  <span className="text-white/20" aria-hidden="true">·</span>
                  <span>100% No Pay-to-Win</span>
                  <span className="text-white/20" aria-hidden="true">·</span>
                  <span>Two Unique Realms</span>
                </div>
              </motion.div>

              {/* Right 4 Pillars (Staggered Scroll Transition) */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {[
                  {
                    icon: Gamepad2,
                    title: 'Crossplay Support',
                    desc: 'PC (Java) and Mobile, Tablet, Xbox, PlayStation, and Switch (Bedrock) play in the exact same world together.',
                  },
                  {
                    icon: Scale,
                    title: '100% Fair Play',
                    desc: 'No bought hearts, no paid kits, no unfair god items. Your skill and game knowledge decide who wins the fight.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Active Anti-Cheat',
                    desc: 'Strict combat checks and active staff moderation keep combat, raiding, and duels completely clean.',
                  },
                  {
                    icon: Swords,
                    title: 'Two Game Modes',
                    desc: 'Choose between high-stakes heart-stealing in Lifesteal, or clans and economy in Survival.',
                  },
                ].map((pillar, idx) => (
                  <motion.div
                    key={pillar.title}
                    initial={{ opacity: 0, y: 35 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                    className="bg-[#0b0e15]/85 border border-red-500/20 backdrop-blur-md p-5 sm:p-7 rounded-sm hover:border-red-500/50 hover:bg-[#0e121a]/90 transition-all duration-300"
                  >
                    <pillar.icon className="w-5 h-5 text-[#ef4444]" />
                    <h3 className="mt-3.5 sm:mt-4 text-sm sm:text-base font-display font-semibold tracking-wide text-[#f4f1ea]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#9aa2b1] font-normal [text-wrap:pretty]">
                      {pillar.desc}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            PHASE 3: HOW TO JOIN AURORIUM (APPROACHING THE CITADEL GATES)
            Transition: Survival glides from left, Lifesteal glides from right
        ===================================================================== */}
        <section id="servers" className="py-16 sm:py-28 lg:py-36 border-t border-red-500/20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl"
            >
              <h2 className="font-display text-2xl sm:text-4xl font-semibold text-[#f4f1ea]">
                How to Join Aurorium
              </h2>
              <p className="mt-2.5 sm:mt-3 text-sm sm:text-base leading-relaxed text-[#9aa2b1] font-normal [text-wrap:pretty]">
                Choose your realm below. Copy the server IP and Bedrock port to connect directly from Java (PC) or Bedrock (Mobile &amp; Console).
              </p>
            </motion.div>

            <div className="mt-10 sm:mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-stretch">
              {/* CARD 1: AURORIUM SURVIVAL */}
              <motion.article
                initial={{ opacity: 0, x: -45 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="group flex flex-col rounded-sm bg-[#0d1017]/85 backdrop-blur-md border border-[#c5a059]/30 overflow-hidden transition-all duration-300 hover:border-[#c5a059]/60 shadow-xl"
              >
                <RealmArtwork
                  src={SURVIVAL_IMAGE}
                  alt="Aurorium Survival fortress"
                  accent="amber"
                  title="AURORIUM SURVIVAL"
                />

                <div className="flex flex-col flex-1 p-5 sm:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-display text-[11px] sm:text-xs font-semibold tracking-[0.16em] uppercase text-[#c5a059]">
                      Clans · Economy · Bounties
                    </span>
                    <Crown className="w-5 h-5 text-[#c5a059] shrink-0" />
                  </div>

                  <h3 className="mt-2.5 sm:mt-3 font-display text-xl sm:text-[1.75rem] font-bold text-[#f4f1ea] tracking-wide">
                    Aurorium Survival
                  </h3>

                  <div className="mt-2.5 inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 rounded-sm bg-[#c5a059]/10 border border-[#c5a059]/30 text-[11px] sm:text-xs font-mono font-semibold text-[#e6ca85] self-start">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#c5a059]" aria-hidden="true" />
                    <span>Minecraft 26.2 · Java &amp; Bedrock Crossplay</span>
                  </div>

                  <p className="mt-3.5 sm:mt-4 text-xs sm:text-[15px] leading-[1.75] text-[#a3aab8] font-normal [text-wrap:pretty]">
                    Team up with your friends, build massive bases, trade on the player-run auction house, and hunt down bounties placed on your enemies.
                  </p>

                  <ul className="mt-5 sm:mt-6 space-y-2 sm:space-y-2.5 text-xs sm:text-sm text-[#c7cdd8] border-t border-white/[0.06] pt-5 sm:pt-6 font-normal">
                    <li className="flex items-start gap-2.5 sm:gap-3">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#c5a059] shrink-0" />
                      <span>
                        <strong className="font-semibold text-[#f1f2f5]">Clan Wars:</strong>{' '}
                        Create a team with <code className="font-mono text-xs text-[#e6ca85]">/team</code>, build bases, and raid rivals.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5 sm:gap-3">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#c5a059] shrink-0" />
                      <span>
                        <strong className="font-semibold text-[#f1f2f5]">Player Economy:</strong>{' '}
                        Buy and sell rare loot with other players using <code className="font-mono text-xs text-[#e6ca85]">/ah</code>.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5 sm:gap-3">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#c5a059] shrink-0" />
                      <span>
                        <strong className="font-semibold text-[#f1f2f5]">Wanted Bounties:</strong>{' '}
                        Put cash rewards on rival players using <code className="font-mono text-xs text-[#e6ca85]">/bounty</code>.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5 sm:gap-3">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#c5a059] shrink-0" />
                      <span>
                        <strong className="font-semibold text-[#f1f2f5]">Shadow Arena &amp; Relics:</strong>{' '}
                        Duel with custom kits via <code className="font-mono text-xs text-[#e6ca85]">/shadowpvp</code> and hunt 1-of-1 server relics via <code className="font-mono text-xs text-[#e6ca85]">/relics</code>.
                      </span>
                    </li>
                  </ul>

                  <div className="mt-auto pt-6 sm:pt-8 border-t border-white/[0.08]">
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 py-3 border-b border-white/[0.06]">
                      <div>
                        <span className="block text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#7c8596] font-semibold">
                          Minecraft Version
                        </span>
                        <span className="mt-1 block font-mono text-xs sm:text-base font-bold text-[#e6ca85] tabular-nums">
                          26.2 (Java &amp; Bedrock)
                        </span>
                      </div>
                      <div className="border-l border-white/[0.07] pl-3 sm:pl-4">
                        <span className="block text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#7c8596] font-semibold">
                          Bedrock Port
                        </span>
                        <span className="mt-1 block font-mono text-xs sm:text-base font-bold text-[#c5a059] tabular-nums">
                          19304
                        </span>
                      </div>
                    </div>

                    <div className="py-3 space-y-1.5">
                      <div>
                        <span className="block text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#7c8596] font-semibold">
                          Java Edition (PC)
                        </span>
                        <span className="mt-0.5 block font-mono text-xs sm:text-sm font-bold text-[#f4f1ea] break-all select-all">
                          auroriumsmp.atbp.cc
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#7c8596] font-semibold">
                          Bedrock Edition (Mobile / Console)
                        </span>
                        <span className="mt-0.5 block font-mono text-xs sm:text-sm font-bold text-[#e6ca85] break-all select-all">
                          auroriumpe.atbp.cc <span className="text-[#8e98aa] font-normal">· Port</span> 19304
                        </span>
                      </div>
                      <span className="block text-[10px] sm:text-[11px] text-[#8e98aa] font-mono break-all">
                        Direct IP: <span className="text-[#d7dce6]">104.234.6.170:25608</span> (Java) · <span className="text-[#c5a059]">104.234.6.170:19304</span> (Bedrock)
                      </span>
                    </div>

                    <div className="mt-2 flex flex-col gap-2.5 sm:gap-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => copyToClipboard('auroriumsmp.atbp.cc', 'survival-ip')}
                          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] rounded-sm text-xs font-display font-bold uppercase tracking-[0.12em] transition-all duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer border ${
                            copiedId === 'survival-ip'
                              ? 'bg-emerald-600 text-white border-emerald-400 shadow-md'
                              : 'bg-[#c5a059] hover:bg-[#d4b06a] text-[#07090e] border-[#e6ca85]/40 shadow-sm'
                          }`}
                        >
                          {copiedId === 'survival-ip' ? (
                            <>
                              <Check className="w-4 h-4 transition-transform duration-200 scale-110" />
                              <span>Copied Java IP!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>Copy Java IP</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => copyToClipboard('auroriumpe.atbp.cc', 'survival-bedrock-ip')}
                          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] rounded-sm text-xs font-display font-bold uppercase tracking-[0.12em] transition-all duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer border ${
                            copiedId === 'survival-bedrock-ip'
                              ? 'bg-emerald-600 text-white border-emerald-400 shadow-md'
                              : 'bg-[#c5a059]/15 hover:bg-[#c5a059]/25 text-[#e6ca85] border-[#c5a059]/45 shadow-sm'
                          }`}
                        >
                          {copiedId === 'survival-bedrock-ip' ? (
                            <>
                              <Check className="w-4 h-4 transition-transform duration-200 scale-110" />
                              <span>Copied Bedrock IP!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>Copy Bedrock IP</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                        <button
                          type="button"
                          onClick={() => openWiki('survival')}
                          className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-sm border border-white/15 bg-transparent hover:bg-white/[0.05] active:scale-[0.98] text-[#e1e5ed] text-xs font-display font-semibold tracking-wider uppercase transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <BookOpen className="w-4 h-4 text-[#c5a059]" />
                          <span>Rules &amp; Commands</span>
                        </button>

                        <a
                          href="https://discord.gg/sKH5jwvPsS"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-sm border border-[#c5a059]/35 bg-[#c5a059]/10 hover:bg-[#c5a059]/20 active:scale-[0.98] text-[#e6ca85] text-xs font-display font-semibold tracking-wider uppercase transition-all duration-200 whitespace-nowrap shrink-0"
                        >
                          <span>Survival Discord</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>

              {/* CARD 2: AURORIUM LIFESTEAL */}
              <motion.article
                initial={{ opacity: 0, x: 45 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="group flex flex-col rounded-sm bg-[#0d1017]/85 backdrop-blur-md border border-red-500/40 overflow-hidden transition-all duration-300 hover:border-red-500/80 shadow-xl"
              >
                <RealmArtwork
                  src={LIFESTEAL_IMAGE}
                  alt="Aurorium Lifesteal colosseum"
                  accent="crimson"
                  title="AURORIUM LIFESTEAL"
                />

                <div className="flex flex-col flex-1 p-5 sm:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-display text-[11px] sm:text-xs font-semibold tracking-[0.16em] uppercase text-[#ef4444]">
                      Hardcore PvP · Steal Hearts · Custom Recipes
                    </span>
                    <Heart className="w-5 h-5 text-[#ef4444] shrink-0 fill-[#ef4444]/30" />
                  </div>

                  <h3 className="mt-2.5 sm:mt-3 font-display text-xl sm:text-[1.75rem] font-bold text-[#f4f1ea] tracking-wide">
                    Aurorium Lifesteal
                  </h3>

                  <div className="mt-2.5 inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 rounded-sm bg-red-500/10 border border-red-500/30 text-[11px] sm:text-xs font-mono font-semibold text-[#f87171] self-start">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444]" aria-hidden="true" />
                    <span>Minecraft 1.21.11 · Java &amp; Bedrock Crossplay</span>
                  </div>

                  <p className="mt-3.5 sm:mt-4 text-xs sm:text-[15px] leading-[1.75] text-[#a3aab8] font-normal [text-wrap:pretty]">
                    High-stakes combat. Every player you kill gives you one of their permanent hearts. Lose all your hearts and get eliminated.
                  </p>

                  <ul className="mt-5 sm:mt-6 space-y-2 sm:space-y-2.5 text-xs sm:text-sm text-[#c7cdd8] border-t border-white/[0.06] pt-5 sm:pt-6 font-normal">
                    <li className="flex items-start gap-2.5 sm:gap-3">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#ef4444] shrink-0" />
                      <span>
                        <strong className="font-semibold text-[#f1f2f5]">Steal Hearts on Kill:</strong>{' '}
                        Gain +1 permanent heart every time you defeat a player (up to 20 hearts max).
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5 sm:gap-3">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#ef4444] shrink-0" />
                      <span>
                        <strong className="font-semibold text-[#f1f2f5]">Death Penalty:</strong>{' '}
                        Lose a heart every time you die. If you hit 0 hearts, you are eliminated.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5 sm:gap-3">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#ef4444] shrink-0" />
                      <span>
                        <strong className="font-semibold text-[#f1f2f5]">ClickVillagers &amp; String:</strong>{' '}
                        Carry pocket villagers in your inventory via Shift + Right-Click, and spawn unli string with <code className="font-mono text-xs text-[#f87171]">/string</code>.
                      </span>
                    </li>
                  </ul>

                  <div className="mt-auto pt-6 sm:pt-8 border-t border-white/[0.08]">
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 py-3 border-b border-white/[0.06]">
                      <div>
                        <span className="block text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#7c8596] font-semibold">
                          Minecraft Version
                        </span>
                        <span className="mt-1 block font-mono text-xs sm:text-base font-bold text-[#f87171] tabular-nums">
                          1.21.11 (Java &amp; Bedrock)
                        </span>
                      </div>
                      <div className="border-l border-white/[0.07] pl-3 sm:pl-4">
                        <span className="block text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#7c8596] font-semibold">
                          Bedrock Port
                        </span>
                        <span className="mt-1 block font-mono text-xs sm:text-base font-bold text-[#ef4444] tabular-nums">
                          19719
                        </span>
                      </div>
                    </div>

                    <div className="py-3">
                      <span className="block text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#7c8596] font-semibold">
                        Server Address (Java &amp; Bedrock)
                      </span>
                      <span className="mt-1 block font-mono text-xs sm:text-sm font-bold text-[#f4f1ea] break-all select-all">
                        aurorium.atbp.fun
                      </span>
                      <span className="mt-1 block text-[10px] sm:text-[11px] text-[#8e98aa] font-mono break-all">
                        Direct IP: <span className="text-[#d7dce6]">104.234.6.170:25664</span> · Bedrock Port: <span className="text-[#ef4444]">19719</span>
                      </span>
                    </div>

                    <div className="mt-2 flex flex-col gap-2.5 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => copyToClipboard('aurorium.atbp.fun', 'lifesteal-ip')}
                        className={`w-full inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 min-h-[46px] rounded-sm text-xs font-display font-bold uppercase tracking-[0.12em] transition-all duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer border ${
                          copiedId === 'lifesteal-ip'
                            ? 'bg-emerald-600 text-white border-emerald-400 shadow-md'
                            : 'bg-[#dc2626] hover:bg-[#b91c1c] text-white border-red-500/50 shadow-sm'
                        }`}
                      >
                        {copiedId === 'lifesteal-ip' ? (
                          <>
                            <Check className="w-4 h-4 transition-transform duration-200 scale-110" />
                            <span>Copied aurorium.atbp.fun!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>Copy Lifesteal IP</span>
                          </>
                        )}
                      </button>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                        <button
                          type="button"
                          onClick={() => openWiki('lifesteal')}
                          className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-sm border border-white/15 bg-transparent hover:bg-white/[0.05] active:scale-[0.98] text-[#e1e5ed] text-xs font-display font-semibold tracking-wider uppercase transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <BookOpen className="w-4 h-4 text-[#ef4444]" />
                          <span>Rules &amp; Commands</span>
                        </button>

                        <a
                          href="https://discord.gg/AGqUrD9dx"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-sm border border-red-500/40 bg-red-500/10 hover:bg-red-500/20 active:scale-[0.98] text-[#f87171] text-xs font-display font-semibold tracking-wider uppercase transition-all duration-200 whitespace-nowrap shrink-0"
                        >
                          <span>Lifesteal Discord</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            </div>
          </div>
        </section>

        {/* =====================================================================
            PHASE 4: SURVIVAL HALL OF FAME (RANKINGS)
            Podiums rise and steps sequence in for Richest, Top Clans, and Most Wanted
        ===================================================================== */}
        <section id="rankings" className="py-16 sm:py-28 lg:py-36 border-t border-red-500/20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            {/* Header + Category Tabs */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
            >
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#c5a059]/40 bg-[#c5a059]/10 text-[#e6ca85] text-xs font-display font-semibold tracking-widest uppercase mb-3">
                  <Crown className="w-3.5 h-3.5 text-[#e6ca85]" />
                  <span>Season 2 Rankings · Aurorium Survival</span>
                </div>
                <h2 className="font-display text-2xl sm:text-4xl font-semibold text-[#f4f1ea]">
                  Survival Hall of Fame
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-[#9aa2b1] font-normal [text-wrap:pretty]">
                  Live server standings for realm wealth, clan supremacy, and active wilderness bounties.
                </p>
              </div>

              {/* Survival Category Switcher */}
              <div
                role="tablist"
                aria-label="Select survival ranking category"
                className="w-full sm:w-auto grid grid-cols-3 sm:flex items-center p-1 rounded-sm bg-[#0d1017]/90 border border-[#c5a059]/35 self-start lg:self-auto backdrop-blur-sm gap-1 overflow-x-auto no-scrollbar"
              >
                {(
                  [
                    { key: 'richest', label: 'The Richest', icon: Coins },
                    { key: 'clans', label: 'Top Clans', icon: Shield },
                    { key: 'bounties', label: 'Most Wanted', icon: Crosshair },
                  ] as const
                ).map(({ key, label, icon: Icon }) => {
                  const isActive = survivalCategory === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSurvivalCategory(key)}
                      className={`inline-flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 sm:py-2.5 min-h-[44px] rounded-sm font-display text-[10px] sm:text-xs font-bold tracking-wider uppercase transition-all duration-200 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#c5a059] text-[#07090e] shadow-sm font-bold'
                          : 'text-[#9aa2b1] hover:text-[#f1f2f5] hover:bg-white/[0.04]'
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#07090e]' : 'text-[#c5a059]'}`} />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* Synchronized Plugin Status Banner */}
            <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 border-b border-[#c5a059]/20 pb-4 text-xs">
              <div className="flex items-center gap-2 text-[#9aa2b1]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] shrink-0" aria-hidden="true" />
                <span className="font-mono text-[#e6ca85] text-[11px] sm:text-xs break-words">
                  {survivalCategory === 'richest' && 'Vault Economy · Synchronized via /bal & Player Auctions'}
                  {survivalCategory === 'clans' && 'BetterTeams Guilds · Ranked by Total Net Worth & Raid Victories'}
                  {survivalCategory === 'bounties' && 'AuroriumBounties · Live High-Value Headhunt Contracts'}
                </span>
              </div>
              <div className="text-[#8a93a5] font-mono text-[10px] sm:text-[11px] uppercase tracking-wider shrink-0">
                {currentBoard.entries.length === 0
                  ? 'Rework Countdown · Monday 5:00 PM PHT'
                  : `Synced Weekly · Last Updated ${LEADERBOARDS_LAST_UPDATED}`}
              </div>
            </div>

            {/* TOP 3 PODIUM & ROSTER TABLE (or Reset Countdown when wiped) */}
            {currentBoard.entries.length === 0 ? (
              <RankingsCountdown />
            ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={survivalCategory}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* TOP 3 PODIUM */}
                <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                  {podiumOrder.map((entry) => {
                    const isFirst = entry.rank === 1;
                    const isSecond = entry.rank === 2;

                    const medalTheme = isFirst
                      ? {
                          label: '1st Place · Champion',
                          border: 'border-[#c5a059]/60 shadow-2xl ring-1 ring-[#c5a059]/30',
                          topBar: 'bg-gradient-to-r from-transparent via-[#c5a059] to-transparent',
                          rankColor: 'text-[#e6ca85]',
                          avatarRing: 'ring-2 ring-[#c5a059] shadow-lg',
                          orderMobile: 'order-1 md:order-2',
                          elevation: 'md:pb-10 md:pt-8 bg-[#12151f]/95',
                          delay: 0.04,
                        }
                      : isSecond
                        ? {
                            label: '2nd Place · Silver',
                            border: 'border-white/20 shadow-lg',
                            topBar: 'bg-gradient-to-r from-transparent via-[#d0d6e2]/80 to-transparent',
                            rankColor: 'text-[#d0d6e2]',
                            avatarRing: 'ring-2 ring-[#d0d6e2]/45',
                            orderMobile: 'order-2 md:order-1',
                            elevation: 'md:py-6 bg-[#0d1017]/90',
                            delay: 0.08,
                          }
                        : {
                            label: '3rd Place · Bronze',
                            border: 'border-[#8c734b]/40 shadow-lg',
                            topBar: 'bg-gradient-to-r from-transparent via-[#8c734b]/85 to-transparent',
                            rankColor: 'text-[#b89569]',
                            avatarRing: 'ring-2 ring-[#8c734b]/45',
                            orderMobile: 'order-3 md:order-3',
                            elevation: 'md:py-6 bg-[#0d1017]/90',
                            delay: 0.12,
                          };

                    return (
                      <motion.div
                        key={`survival-${currentBoard.label}-${entry.rank}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: medalTheme.delay, ease: [0.16, 1, 0.3, 1] }}
                        className={`relative rounded-sm border p-4 sm:p-6 text-center overflow-hidden backdrop-blur-md ${medalTheme.border} ${medalTheme.orderMobile} ${medalTheme.elevation}`}
                      >
                        <div className={`absolute top-0 inset-x-0 h-[2px] ${medalTheme.topBar}`} aria-hidden="true" />

                        <div className={`inline-flex items-center justify-center gap-1.5 font-display text-xs font-semibold tracking-[0.2em] uppercase ${medalTheme.rankColor}`}>
                          {isFirst && <Crown className="w-3.5 h-3.5 text-[#e6ca85]" />}
                          <span>{medalTheme.label}</span>
                        </div>

                        <div className="mt-4 sm:mt-5 flex justify-center">
                          <PlayerAvatar
                            username={entry.avatarUser}
                            size={isFirst ? 76 : 64}
                            accent="amber"
                            className={medalTheme.avatarRing}
                          />
                        </div>

                        <h3 className="mt-3.5 sm:mt-4 font-display text-base sm:text-lg font-semibold text-[#f4f1ea] tracking-wide truncate">
                          {entry.name}
                        </h3>
                        {entry.secondaryLabel && (
                          <p className="mt-1 text-xs text-[#8a93a5] font-light truncate">
                            {entry.secondaryLabel}
                          </p>
                        )}

                        <div className="mt-4 sm:mt-5 pt-3.5 sm:pt-4 border-t border-white/[0.06]">
                          <div className="font-mono text-lg sm:text-2xl font-bold tabular-nums text-[#e6ca85]">
                            {entry.metricDisplay}
                          </div>
                          <div className="mt-1 text-xs text-[#7c8596] font-mono tabular-nums">
                            {entry.subMetric}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* ROSTER TABLE */}
                <div className="mt-8 rounded-sm border border-[#c5a059]/25 bg-[#0c0f16]/95 backdrop-blur-md overflow-hidden shadow-2xl">
                  <div className="sm:hidden px-4 py-2 text-[10px] text-[#8a93a5] font-mono flex items-center justify-between border-b border-[#c5a059]/20 bg-[#080b10]">
                    <span>← Swipe table horizontally →</span>
                    <span className="text-[#c5a059]">Top 10 Standings</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[560px]">
                      <thead>
                        <tr className="border-b border-[#c5a059]/20 text-[11px] font-display font-semibold tracking-[0.18em] uppercase text-[#8a93a5] bg-[#080b10]">
                          <th className="py-3.5 sm:py-4 pl-4 sm:pl-6 pr-2 sm:pr-3 w-16 sm:w-20">Rank</th>
                          <th className="py-3.5 sm:py-4 px-3 sm:px-4">
                            {survivalCategory === 'clans' ? 'Clan' : 'Player'}
                          </th>
                          {currentBoard.secondaryHeader && (
                            <th className="py-3.5 sm:py-4 px-3 sm:px-4">{currentBoard.secondaryHeader}</th>
                          )}
                          <th className="py-3.5 sm:py-4 px-3 sm:px-4 hidden sm:table-cell">Season Record</th>
                          <th className="py-3.5 sm:py-4 pl-3 sm:pl-4 pr-4 sm:pr-6 text-right">{currentBoard.metricHeader}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.05] text-sm">
                        {currentBoard.entries.map((row) => {
                          const rankColor =
                            row.rank === 1
                              ? 'text-[#e6ca85]'
                              : row.rank === 2
                                ? 'text-[#d0d6e2]'
                                : row.rank === 3
                                  ? 'text-[#b89569]'
                                  : 'text-[#7c8596]';

                          return (
                            <tr
                              key={`survival-${currentBoard.label}-row-${row.rank}`}
                              className="hover:bg-[#c5a059]/[0.035] transition-colors"
                            >
                              <td className={`py-3.5 pl-6 pr-3 font-mono font-bold tabular-nums ${rankColor}`}>
                                #{String(row.rank).padStart(2, '0')}
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-3">
                                  <PlayerAvatar
                                    username={row.avatarUser}
                                    size={32}
                                    accent="amber"
                                  />
                                  <span className="font-medium text-[#f1f2f5] whitespace-nowrap">
                                    {row.name}
                                  </span>
                                </div>
                              </td>
                              {currentBoard.secondaryHeader && (
                                <td className="py-3.5 px-4 text-[#9aa2b1] whitespace-nowrap font-light">
                                  {row.secondaryLabel}
                                </td>
                              )}
                              <td className="py-3.5 px-4 text-[#7c8596] font-mono text-xs tabular-nums hidden sm:table-cell whitespace-nowrap">
                                {row.subMetric}
                              </td>
                              <td className="py-3.5 pl-4 pr-6 text-right font-mono font-bold tabular-nums whitespace-nowrap text-[#e6ca85]">
                                {row.metricDisplay}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
            )}
          </div>
        </section>

      </main>

      {/* =====================================================================
          FOOTER
      ===================================================================== */}
      <footer className="relative z-10 border-t border-red-500/20 bg-[#06080d]/90 backdrop-blur-md py-10 sm:py-14 safe-pb">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 sm:gap-8 pb-8 sm:pb-10 border-b border-white/[0.06]">
            <div>
              <a
                href="#top"
                className="font-display text-lg sm:text-xl font-bold tracking-[0.22em] text-[#f4f1ea] hover:text-[#ef4444] transition-colors"
              >
                AURORIUM
              </a>
              <p className="mt-1.5 sm:mt-2 text-[11px] sm:text-xs tracking-[0.12em] uppercase text-[#7c8596]">
                Season 2 Active · Java &amp; Bedrock Crossplay
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-xs sm:text-sm text-[#9aa2b1]">
              <a href="#about" className="hover:text-[#f1f2f5] transition-colors whitespace-nowrap">
                About
              </a>
              <a href="#servers" className="hover:text-[#f1f2f5] transition-colors whitespace-nowrap">
                How to Join
              </a>
              <a href="#rankings" className="hover:text-[#f1f2f5] transition-colors whitespace-nowrap">
                Leaderboards
              </a>
              <button
                type="button"
                onClick={() => openWiki('rules')}
                className="hover:text-[#f1f2f5] transition-colors whitespace-nowrap cursor-pointer"
              >
                Rules &amp; Commands
              </button>
              <button
                type="button"
                onClick={() => setFullWikiOpen(true)}
                className="text-[#e6ca85] hover:text-[#f5dfa3] transition-colors whitespace-nowrap font-semibold cursor-pointer"
              >
                Wiki
              </button>
              <a
                href="https://discord.gg/sKH5jwvPsS"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#e6ca85] hover:text-[#f5dfa3] transition-colors whitespace-nowrap font-semibold"
              >
                Survival Discord
              </a>
              <a
                href="https://discord.gg/AGqUrD9dx"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#ef4444] hover:text-[#f87171] transition-colors whitespace-nowrap font-semibold"
              >
                Lifesteal Discord
              </a>
            </div>
          </div>

          <div className="mt-6 sm:mt-8 flex flex-col gap-3 sm:gap-4 text-[11px] sm:text-xs text-[#94a3b8]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <p>© {new Date().getFullYear()} Aurorium. All rights reserved.</p>
              <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-2">
                <button
                  type="button"
                  onClick={() => openLegal('terms')}
                  className="hover:text-[#f1f2f5] transition-colors cursor-pointer"
                >
                  Terms &amp; Conditions
                </button>
                <button
                  type="button"
                  onClick={() => openLegal('privacy')}
                  className="hover:text-[#f1f2f5] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
                <button
                  type="button"
                  onClick={() => openLegal('cookies')}
                  className="hover:text-[#e6ca85] transition-colors cursor-pointer"
                >
                  Cookie Settings
                </button>
              </div>
            </div>
            <p className="text-[#7c8596] text-[10px] sm:text-xs">
              Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.
            </p>
          </div>
        </div>
      </footer>

      {/* =====================================================================
          RULES & COMMANDS MODAL
      ===================================================================== */}
      <AnimatePresence>
        {wikiOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="wiki-drawer-title"
            onClick={() => setWikiOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="relative w-full max-w-full sm:max-w-2xl h-full bg-[#0b0e15] border-l border-red-500/30 flex flex-col shadow-2xl safe-pb"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 sm:py-5 border-b border-white/[0.08]">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <ScrollText className="w-5 h-5 text-[#ef4444] shrink-0" />
                  <h2
                    id="wiki-drawer-title"
                    className="font-display text-base sm:text-xl font-semibold text-[#f4f1ea] truncate"
                  >
                    Aurorium Rules &amp; Guide
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setWikiOpen(false)}
                  aria-label="Close Rules and Wiki"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-white/10 text-[#a3aab8] hover:text-white hover:bg-white/[0.05] active:scale-95 transition-all duration-150 cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tab Bar */}
              <div className="px-4 sm:px-6 py-2.5 sm:py-3 border-b border-white/[0.08] bg-[#080a0f] flex items-center gap-2 overflow-x-auto no-scrollbar">
                {(
                  [
                    { key: 'rules', label: 'Server Rules' },
                    { key: 'survival', label: 'Survival Guide' },
                    { key: 'lifesteal', label: 'Lifesteal Guide' },
                  ] as const
                ).map((tab) => {
                  const isActive = wikiTab === tab.key;
                  const activeClasses =
                    tab.key === 'lifesteal'
                      ? 'bg-[#dc2626] text-white shadow-sm'
                      : tab.key === 'survival'
                        ? 'bg-[#c5a059] text-[#07090e] shadow-sm'
                        : 'bg-white/15 text-white';

                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setWikiTab(tab.key)}
                      className={`px-3.5 py-2 min-h-[38px] rounded-md text-xs sm:text-sm font-semibold transition-all duration-150 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive ? activeClasses : 'text-[#9aa2b1] hover:text-white hover:bg-white/[0.05]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 sm:py-7 safe-pb">
                <AnimatePresence mode="wait">
                  {wikiTab === 'rules' && (
                    <motion.div
                      key="tab-rules"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-8"
                    >
                      <div>
                        <h3 className="text-base font-semibold text-[#f4f1ea]">
                          General Server Rules
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#9aa2b1] [text-wrap:pretty]">
                          Follow these simple rules so everyone enjoys a fun, fair, and competitive experience.
                        </p>
                      </div>

                      <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
                        {GENERAL_RULES.map((rule) => (
                          <div key={rule.code} className="py-5 flex gap-4">
                            <span className="font-mono text-xs font-semibold text-[#ef4444] tabular-nums pt-1 shrink-0">
                              {rule.code}
                            </span>
                            <div>
                              <h4 className="text-sm font-semibold text-[#f1f2f5]">{rule.title}</h4>
                              <p className="mt-1.5 text-sm leading-relaxed text-[#9aa2b1] [text-wrap:pretty]">
                                {rule.detail}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {wikiTab === 'survival' && (
                    <motion.div
                      key="tab-survival"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-8"
                    >
                      <div>
                        <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#e6ca85]">
                          Java: auroriumsmp.atbp.cc · Bedrock: auroriumpe.atbp.cc (Port 19304)
                        </span>
                        <h3 className="mt-1.5 font-display text-xl font-semibold text-[#f4f1ea]">
                          Complete Aurorium Survival Guide
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#9aa2b1] [text-wrap:pretty]">
                          Everything you need to survive, earn money, build a clan, and dominate the reworked Aurorium realm.
                        </p>
                      </div>

                      {/* Complete Tips to Play on Aurorium */}
                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-[#f1f2f5] flex items-center gap-2">
                          <Compass className="w-4 h-4 text-[#c5a059]" />
                          <span>Complete Tips to Play on Aurorium</span>
                        </h4>
                        <div className="divide-y divide-white/[0.07] border border-white/[0.08] rounded-lg bg-[#090c14]">
                          {SURVIVAL_PLAY_TIPS.map((item) => (
                            <div key={item.step} className="p-3.5 sm:p-4 flex gap-3.5">
                              <span className="font-mono text-xs font-bold text-[#e6ca85] tabular-nums pt-0.5 shrink-0">
                                {item.step}
                              </span>
                              <div className="min-w-0">
                                <h5 className="text-sm font-semibold text-[#f4f1ea]">{item.title}</h5>
                                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#9aa2b1] [text-wrap:pretty]">
                                  {item.tip}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-[#f1f2f5] flex items-center gap-2">
                          <Flame className="w-4 h-4 text-[#c5a059]" />
                          <span>Raiding &amp; Wilderness Guidelines</span>
                        </h4>
                        <ul className="space-y-2.5 text-sm text-[#a3aab8] leading-relaxed [text-wrap:pretty]">
                          <li>• Raiding and hunting unclaimed wilderness bases is completely allowed.</li>
                          <li>• Always use <code className="font-mono text-xs text-[#e6ca85]">/ah</code> to trade safely without fear of being scammed.</li>
                          <li>• Challenge rivals to anonymous 1v1 duels with equal gear and coin bets via <code className="font-mono text-xs text-[#e6ca85]">/shadowpvp</code>.</li>
                          <li>• Lag machines and crash exploits are strictly forbidden.</li>
                        </ul>
                      </div>

                      {/* Rework Special Features Showcase */}
                      <div className="p-4 rounded-lg bg-[#0b0e17] border border-[#c5a059]/30">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#e6ca85]">
                          <Package className="w-3.5 h-3.5 text-[#c5a059]" />
                          <span>Aurorium Special Features &amp; Kits</span>
                        </div>
                        <ul className="mt-3 space-y-2 text-xs sm:text-sm text-[#a3aab8] leading-relaxed [text-wrap:pretty]">
                          <li>
                            • <strong className="text-[#f1f2f5]">Shadow Arena Kits (<code className="font-mono text-xs text-[#e6ca85]">/shadowpvp</code>):</strong> Open the GUI to queue Ranked, Practice, or Wager 1v1s with <strong className="text-[#f1f2f5]">Mace &amp; Spear</strong> (Density III Mace, Sharp IV Lunge II Spear, 32 Wind Charges, 4 Pearls, 1 Totem) or <strong className="text-[#f1f2f5]">Pure Sword</strong> (Sharp V Sword, Healing II &amp; Speed II, no totems or shields).
                          </li>
                          <li>
                            • <strong className="text-[#f1f2f5]">Built-In Server GUIs:</strong> Type <code className="font-mono text-xs text-[#e6ca85]">/team</code> (Clans), <code className="font-mono text-xs text-[#e6ca85]">/shadowpvp</code> (Duels), <code className="font-mono text-xs text-[#e6ca85]">/au</code> (Relics), <code className="font-mono text-xs text-[#e6ca85]">/homes</code> (Waypoints), <code className="font-mono text-xs text-[#e6ca85]">/shop</code>, or <code className="font-mono text-xs text-[#e6ca85]">/ah</code> — works cleanly on both Java and Bedrock.
                          </li>
                          <li>
                            • <strong className="text-[#f1f2f5]">1-of-1 Relics &amp; Auto-Bounties:</strong> Track the Mace, Riftblade, Echo Horn, and Umbra via <code className="font-mono text-xs text-[#e6ca85]">/relics</code>. Claim your free Iron kit with <code className="font-mono text-xs text-[#e6ca85]">/starter</code>.
                          </li>
                          <li>
                            • <strong className="text-[#f1f2f5]">Graves &amp; Ghost Revive:</strong> Teammates have 3 minutes to punch your tombstone 3 times to revive you on the spot, or type <code className="font-mono text-xs text-[#e6ca85]">/giveup</code> (loot stays safe for 10 minutes).
                          </li>
                          <li>
                            • <strong className="text-[#f1f2f5]">Villager Buckets, VeinMiner &amp; Voice Chat:</strong> Right-click Villagers with an empty bucket to move them with unlimited trades preserved, sneak-mine full ore veins, stack SmartSpawners, and use Simple Voice Chat across Java &amp; Bedrock.
                          </li>
                        </ul>
                      </div>

                      <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
                          <div>
                            <h4 className="text-sm font-semibold text-[#f1f2f5] flex items-center gap-2">
                              <Terminal className="w-4 h-4 text-[#c5a059]" />
                              <span>Survival Commands Directory</span>
                            </h4>
                            <p className="text-xs text-[#8a93a5] mt-0.5">
                              Tap any section to expand or collapse commands.
                            </p>
                          </div>
                          <div className="flex items-center gap-2 self-start sm:self-auto">
                            <button
                              type="button"
                              onClick={() => setExpandedCategories(SURVIVAL_COMMAND_CATEGORIES.map((c) => c.category))}
                              className="text-[11px] font-mono text-[#8a93a5] hover:text-[#e6ca85] transition-colors cursor-pointer"
                            >
                              Expand All
                            </button>
                            <span className="text-white/20">·</span>
                            <button
                              type="button"
                              onClick={() => setExpandedCategories([])}
                              className="text-[11px] font-mono text-[#8a93a5] hover:text-[#e6ca85] transition-colors cursor-pointer"
                            >
                              Collapse All
                            </button>
                          </div>
                        </div>

                        {/* Category Filter Pills */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCategoryPillClick('all')}
                            className={`px-3 py-1.5 min-h-[36px] rounded-sm font-display text-[11px] font-bold tracking-wider uppercase transition-all duration-150 active:scale-95 shrink-0 cursor-pointer ${
                              survivalCommandCategory === 'all'
                                ? 'bg-[#c5a059] text-[#07090e]'
                                : 'bg-white/[0.04] text-[#9aa2b1] hover:text-[#f1f2f5] hover:bg-white/[0.08]'
                            }`}
                          >
                            All Categories
                          </button>
                          {SURVIVAL_COMMAND_CATEGORIES.map((cat) => {
                            const CatIcon = cat.icon;
                            const isActive = survivalCommandCategory === cat.category;
                            return (
                              <button
                                key={cat.category}
                                type="button"
                                onClick={() => handleCategoryPillClick(cat.category)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-sm font-display text-[11px] font-bold tracking-wider uppercase transition-all duration-150 active:scale-95 shrink-0 cursor-pointer ${
                                  isActive
                                    ? 'bg-[#c5a059] text-[#07090e]'
                                    : 'bg-white/[0.04] text-[#9aa2b1] hover:text-[#f1f2f5] hover:bg-white/[0.08]'
                                }`}
                              >
                                <CatIcon className={`w-3 h-3 shrink-0 ${isActive ? 'text-[#07090e]' : 'text-[#c5a059]'}`} />
                                <span>{cat.category}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Expandable Command Accordions */}
                        <div className="space-y-3 pt-1">
                          {SURVIVAL_COMMAND_CATEGORIES
                            .filter((cat) => survivalCommandCategory === 'all' || survivalCommandCategory === cat.category)
                            .map((cat) => {
                              const CatIcon = cat.icon;
                              const isOpen = expandedCategories.includes(cat.category);

                              return (
                                <div
                                  key={cat.category}
                                  className={`border rounded-md overflow-hidden transition-colors ${
                                    isOpen ? 'border-[#c5a059]/35 bg-[#0c0f17]' : 'border-white/[0.08] bg-[#090b12]'
                                  }`}
                                >
                                  {/* Accordion Toggle Header */}
                                  <button
                                    type="button"
                                    onClick={() => toggleCategory(cat.category)}
                                    aria-expanded={isOpen}
                                    className="w-full p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left hover:bg-white/[0.025] active:bg-white/[0.04] transition-colors cursor-pointer select-none"
                                  >
                                    <div className="flex items-center gap-3 min-w-0">
                                      <div
                                        className={`w-8 h-8 rounded-sm flex items-center justify-center shrink-0 transition-colors ${
                                          isOpen
                                            ? 'bg-[#c5a059]/20 border border-[#c5a059]/40'
                                            : 'bg-white/[0.04] border border-white/[0.08]'
                                        }`}
                                      >
                                        <CatIcon className={`w-4 h-4 ${isOpen ? 'text-[#e6ca85]' : 'text-[#c5a059]'}`} />
                                      </div>
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                          <h5 className="font-display text-sm font-semibold tracking-wide text-[#f4f1ea] truncate">
                                            {cat.category}
                                          </h5>
                                          <span className="font-mono text-[10px] tracking-wider uppercase px-2 py-0.5 rounded-full border border-white/[0.08] bg-white/[0.03] text-[#8a93a5] hidden sm:inline-block">
                                            {cat.tag}
                                          </span>
                                        </div>
                                        <p className="text-[11px] text-[#8a93a5] font-mono mt-0.5">
                                          {cat.commands.length} commands available
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-2.5 shrink-0">
                                      <span className="text-xs font-mono font-medium text-[#c5a059] hidden sm:inline-block">
                                        {isOpen ? 'Collapse' : 'Expand'}
                                      </span>
                                      <div
                                        className={`w-7 h-7 rounded-sm flex items-center justify-center bg-white/[0.04] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                          isOpen ? 'rotate-180 bg-[#c5a059]/15' : ''
                                        }`}
                                      >
                                        <ChevronDown
                                          className={`w-4 h-4 transition-colors duration-200 ${
                                            isOpen ? 'text-[#e6ca85]' : 'text-[#8a93a5]'
                                          }`}
                                        />
                                      </div>
                                    </div>
                                  </button>

                                  {/* Accordion Content */}
                                  <AnimatePresence initial={false}>
                                    {isOpen && (
                                      <motion.div
                                        key="accordion-content"
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                                        className="overflow-hidden border-t border-white/[0.08] bg-[#07090e]"
                                      >
                                        <div className="divide-y divide-white/[0.06]">
                                          {cat.commands.map((item) => (
                                            <div
                                              key={item.cmd}
                                              className="p-3 sm:p-3.5 flex items-start justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                                            >
                                              <div className="min-w-0">
                                                <code className="font-mono text-xs sm:text-sm font-semibold text-[#e6ca85]">
                                                  {item.cmd}
                                                </code>
                                                <p className="mt-1 text-xs text-[#9aa2b1] leading-relaxed [text-wrap:pretty]">
                                                  {item.desc}
                                                </p>
                                              </div>
                                              <button
                                                type="button"
                                                onClick={() => copyToClipboard(item.cmd, `cmd-${item.cmd}`)}
                                                aria-label={`Copy command ${item.cmd}`}
                                                className="inline-flex items-center justify-center w-8 h-8 rounded-sm text-[#8a93a5] hover:text-white hover:bg-white/[0.08] active:scale-90 transition-all duration-150 shrink-0 cursor-pointer"
                                              >
                                                {copiedId === `cmd-${item.cmd}` ? (
                                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                                ) : (
                                                  <Copy className="w-3.5 h-3.5" />
                                                )}
                                              </button>
                                            </div>
                                          ))}
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {wikiTab === 'lifesteal' && (
                    <motion.div
                      key="tab-lifesteal"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-6"
                    >
                      <div>
                        <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#f87171]">
                          aurorium.atbp.fun · Bedrock Port 19719
                        </span>
                        <h3 className="mt-1.5 font-display text-xl font-semibold text-[#f4f1ea]">
                          Aurorium Lifesteal
                        </h3>
                      </div>

                      <div className="p-6 rounded-lg bg-[#080a0f] border border-red-500/30">
                        <p className="text-sm sm:text-base leading-relaxed text-[#f1f2f5] font-normal [text-wrap:pretty]">
                          A Lifesteal World-inspired Asia server with events, PvP, custom recipe, and a competitive community. Java &amp; Bedrock supported!
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          COOKIE CONSENT BANNER & LEGAL / PRIVACY DRAWER
      ===================================================================== */}
      <CookieConsentBanner
        visible={cookieConsent === null && !legalOpen}
        onAcceptAll={() => handleSaveCookieConsent(true, true)}
        onRejectOptional={() => handleSaveCookieConsent(false, false)}
        onOpenCustomize={() => openLegal('cookies')}
        onOpenLegal={openLegal}
      />

      <LegalDrawer
        open={legalOpen}
        activeTab={legalTab}
        consent={cookieConsent}
        onClose={() => setLegalOpen(false)}
        onChangeTab={setLegalTab}
        onSavePreferences={handleSaveCookieConsent}
      />

      <AuroriumWiki
        open={fullWikiOpen}
        onClose={() => setFullWikiOpen(false)}
      />

    </div>
  );
}
