import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Crown,
  Flame,
  Hammer,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

type WikiCategoryId = 'relics' | 'progression';

interface WikiRelicCard {
  id: string;
  name: string;
  event: string;
  status: 'revealed' | 'mystery';
  image?: string;
  activeSkill?: {
    name: string;
    detail: string;
  };
  passiveSkill?: {
    name: string;
    detail: string;
  };
  command?: {
    cmd: string;
    desc: string;
  };
  mysteryText?: string;
}

const RELIC_CARDS: WikiRelicCard[] = [
  {
    id: 'architect',
    name: 'Architect',
    event: 'Builder Event',
    status: 'revealed',
    image: '/src/assets/images/relics/architect_reveal.png',
    activeSkill: {
      name: "Builder's Line",
      detail:
        'Place 2–7 blocks in a line (Horizontal, Vertical, or Clockwise).',
    },
    passiveSkill: {
      name: "Architect's Grace",
      detail: 'Grants Haste II, +2 Block Reach, and No Fall Damage while wielded.',
    },
    command: {
      cmd: '/wand undo',
      desc: 'Undo your last Architect wand block placement.',
    },
  },
  {
    id: 'mace',
    name: 'Sovereign (Mace)',
    event: 'Blood Altar',
    status: 'mystery',
    mysteryText: 'Item revealing soon, what could be the doom?',
  },
  {
    id: 'riftblade',
    name: 'Riftblade',
    event: 'End War',
    status: 'mystery',
    image: '/src/assets/images/relics/riftblade_mystery_teaser.jpg',
    mysteryText: 'Item revealing soon, what could be the doom?',
  },
  {
    id: 'echo_horn',
    name: 'Echo Horn',
    event: "Warden's Awakening",
    status: 'mystery',
    image: '/src/assets/images/relics/echohorn_mystery_teaser.jpg',
    mysteryText: 'Item revealing soon, what could be the doom?',
  },
  {
    id: 'umbra',
    name: 'Umbra',
    event: 'Eclipse Circle',
    status: 'mystery',
    image: '/src/assets/images/relics/umbra_mystery_teaser.jpg',
    mysteryText: 'Item revealing soon, what could be the doom?',
  },
];

const RELIC_COMMANDS = [
  { cmd: '/au', desc: 'Open the Aurorium Relics Info GUI.' },
  { cmd: '/relics', desc: 'List all 1-of-1 Relics, abilities, cooldowns, and live holders.' },
];

interface AuroriumWikiProps {
  open: boolean;
  onClose: () => void;
}

export default function AuroriumWiki({ open, onClose }: AuroriumWikiProps) {
  const [activeCategory, setActiveCategory] = useState<WikiCategoryId>('relics');
  const [expandedRelics, setExpandedRelics] = useState<string[]>(['architect']);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const toggleRelic = (id: string) => {
    setExpandedRelics((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const copyText = (text: string, key: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const categories: {
    id: WikiCategoryId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'relics', label: 'Relics', icon: Crown },
    { id: 'progression', label: 'Progression', icon: Sparkles },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-0 sm:p-4 lg:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="aurorium-wiki-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-5xl h-[100dvh] sm:h-[88dvh] sm:rounded-xl bg-[#090c13] border border-[#c5a059]/30 shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-white/[0.08] bg-[#07090e] shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-md bg-[#c5a059]/15 border border-[#c5a059]/40 flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4 text-[#e6ca85]" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="aurorium-wiki-title"
                    className="font-display text-base sm:text-lg font-bold tracking-wider uppercase text-[#f4f1ea] truncate"
                  >
                    Aurorium Custom Items Wiki
                  </h2>
                  <p className="text-[11px] font-mono text-[#8a93a5] truncate">
                    Relics · Progression
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Aurorium Wiki"
                className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-white/10 text-[#a3aab8] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Category Pills */}
            <div className="md:hidden border-b border-white/[0.08] bg-[#080a10] px-4 py-3 flex items-center gap-2 shrink-0">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#c5a059] text-[#07090e]'
                        : 'bg-white/[0.04] text-[#9aa2b1] hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Body Layout: Sidebar + Content */}
            <div className="flex-1 flex min-h-0 overflow-hidden">
              {/* Desktop Sidebar */}
              <aside className="hidden md:flex flex-col w-60 border-r border-white/[0.08] bg-[#07090f] p-4 shrink-0">
                <p className="px-2.5 pb-2 text-[10px] font-mono uppercase tracking-[0.18em] text-[#7c8596]">
                  Categories
                </p>
                <nav className="space-y-1">
                  {categories.map((cat) => {
                    const Icon = cat.icon;
                    const isActive = activeCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveCategory(cat.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-left text-xs font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#c5a059]/15 text-[#f4f1ea] border border-[#c5a059]/40'
                            : 'text-[#9aa2b1] hover:text-[#f1f2f5] hover:bg-white/[0.04] border border-transparent'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-[#e6ca85]' : 'text-[#7c8596]'
                          }`}
                        />
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </nav>

                {/* Quick Connect */}
                <div className="mt-auto pt-6">
                  <div className="p-3.5 rounded-lg bg-[#0c1018] border border-white/[0.08] space-y-2">
                    <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#e6ca85]">
                      <Flame className="w-3.5 h-3.5 text-[#c5a059]" />
                      <span>Quick Connect</span>
                    </div>
                    <div className="space-y-1">
                      <p className="font-mono text-[11px] text-[#f1f2f5] break-all">
                        Java: auroriumsmp.atbp.cc
                      </p>
                      <p className="font-mono text-[10px] text-[#8a93a5] break-all">
                        Bedrock: auroriumpe.atbp.cc : 19304
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText('auroriumsmp.atbp.cc', 'wiki-ip')}
                      className="w-full mt-1 py-1.5 px-2.5 rounded bg-[#c5a059]/15 hover:bg-[#c5a059]/25 border border-[#c5a059]/35 text-[11px] font-semibold text-[#e6ca85] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {copiedKey === 'wiki-ip' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Java IP Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Java IP</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </aside>

              {/* Main Content Pane */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 sm:py-8">
                {activeCategory === 'relics' ? (
                  <div className="max-w-3xl space-y-8">
                    <div className="pb-5 border-b border-white/[0.08]">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#c5a059]/35 bg-[#c5a059]/10 text-[10px] font-mono uppercase tracking-[0.16em] text-[#e6ca85]">
                        AuroriumRelics
                      </span>
                      <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[#f4f1ea]">
                        1-of-1 Server Relics
                      </h3>
                      <p className="mt-2 text-sm text-[#9aa2b1] leading-relaxed [text-wrap:pretty]">
                        Only ONE of each Relic exists on the entire server at a time. Click any Relic below to inspect its skills or teaser status.
                      </p>
                    </div>

                    {/* Relic Cards with Dropdowns */}
                    <section className="space-y-3.5">
                      <h4 className="font-display text-base sm:text-lg font-semibold text-[#f4f1ea] flex items-center gap-2">
                        <span className="w-1.5 h-4 rounded-full bg-[#c5a059]" />
                        <span>Relic Vault</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                        {RELIC_CARDS.map((relic) => {
                          const isRevealed = relic.status === 'revealed';
                          const isOpen = expandedRelics.includes(relic.id);
                          return (
                            <div
                              key={relic.id}
                              className={`group rounded-lg overflow-hidden border bg-[#0b0e16] transition-colors ${
                                isRevealed
                                  ? 'border-[#c5a059]/50 shadow-[0_0_24px_rgba(197,160,89,0.12)]'
                                  : 'border-white/[0.08] hover:border-red-500/35'
                              }`}
                            >
                              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#06080e]">
                                {relic.image ? (
                                  <img
                                    src={relic.image}
                                    alt={
                                      isRevealed
                                        ? `${relic.name} Relic reveal`
                                        : `${relic.name} mystery teaser`
                                    }
                                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                                  />
                                ) : (
                                  <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1f0d12] via-[#0c0e15] to-[#1a1309] relative">
                                    <div className="w-14 h-14 rounded-full border border-red-500/35 bg-black/50 flex items-center justify-center shadow-[0_0_30px_rgba(220,38,38,0.25)]">
                                      <Hammer className="w-6 h-6 text-[#f87171]" />
                                    </div>
                                    <span className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#8a93a5]">
                                      Sealed Relic
                                    </span>
                                  </div>
                                )}
                                <div
                                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0e16] via-[#0b0e16]/25 to-transparent"
                                  aria-hidden="true"
                                />
                                <span
                                  className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-[0.14em] backdrop-blur-md border ${
                                    isRevealed
                                      ? 'bg-[#c5a059]/25 border-[#e6ca85]/50 text-[#f5dfa3]'
                                      : 'bg-black/70 border-red-500/40 text-[#f87171]'
                                  }`}
                                >
                                  {isRevealed ? 'Revealed' : 'Mystery'}
                                </span>
                              </div>

                              {/* Card Header + Dropdown Trigger */}
                              <button
                                type="button"
                                onClick={() => toggleRelic(relic.id)}
                                aria-expanded={isOpen}
                                className="w-full p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left hover:bg-white/[0.025] transition-colors cursor-pointer"
                              >
                                <div className="min-w-0">
                                  <h5 className="font-display text-sm sm:text-base font-bold text-[#f4f1ea] truncate">
                                    {relic.name}
                                  </h5>
                                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#8a93a5]">
                                    {relic.event}
                                  </span>
                                </div>
                                <div
                                  className={`w-7 h-7 rounded-md flex items-center justify-center border transition-all duration-200 shrink-0 ${
                                    isOpen
                                      ? 'rotate-180 border-[#c5a059]/40 bg-[#c5a059]/15 text-[#e6ca85]'
                                      : 'border-white/10 bg-white/[0.04] text-[#8a93a5]'
                                  }`}
                                >
                                  <ChevronDown className="w-4 h-4" />
                                </div>
                              </button>

                              {/* Expandable Dropdown Body */}
                              <AnimatePresence initial={false}>
                                {isOpen && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                                    className="overflow-hidden border-t border-white/[0.07] bg-[#07090f]"
                                  >
                                    {isRevealed ? (
                                      <div className="p-3.5 sm:p-4 space-y-3 text-xs">
                                        {relic.activeSkill && (
                                          <div className="p-2.5 rounded-md border border-[#c5a059]/25 bg-[#c5a059]/[0.06]">
                                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#e6ca85] font-semibold">
                                              Active Skill · {relic.activeSkill.name}
                                            </span>
                                            <p className="mt-1 text-[#c7cdd8] leading-relaxed">
                                              {relic.activeSkill.detail}
                                            </p>
                                          </div>
                                        )}
                                        {relic.passiveSkill && (
                                          <div className="p-2.5 rounded-md border border-white/[0.08] bg-white/[0.02]">
                                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#9aa2b1] font-semibold">
                                              Passive Skill · {relic.passiveSkill.name}
                                            </span>
                                            <p className="mt-1 text-[#c7cdd8] leading-relaxed">
                                              {relic.passiveSkill.detail}
                                            </p>
                                          </div>
                                        )}
                                        {relic.command && (
                                          <div className="p-2.5 rounded-md border border-white/[0.08] bg-[#0b0e16] flex items-center justify-between gap-2.5">
                                            <div className="min-w-0">
                                              <code className="font-mono text-xs font-semibold text-[#e6ca85]">
                                                {relic.command.cmd}
                                              </code>
                                              <p className="mt-0.5 text-[11px] text-[#9aa2b1] leading-relaxed">
                                                {relic.command.desc}
                                              </p>
                                            </div>
                                            <button
                                              type="button"
                                              onClick={() => copyText(relic.command!.cmd, `card-${relic.id}`)}
                                              aria-label={`Copy ${relic.command.cmd}`}
                                              className="inline-flex items-center justify-center w-7 h-7 rounded text-[#8a93a5] hover:text-white hover:bg-white/[0.08] shrink-0 cursor-pointer"
                                            >
                                              {copiedKey === `card-${relic.id}` ? (
                                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                              ) : (
                                                <Copy className="w-3.5 h-3.5" />
                                              )}
                                            </button>
                                          </div>
                                        )}
                                      </div>
                                    ) : (
                                      <div className="p-4 flex items-center gap-2.5 text-xs text-[#9aa2b1] italic">
                                        <Lock className="w-3.5 h-3.5 text-[#f87171] shrink-0" />
                                        <span>{relic.mysteryText}</span>
                                      </div>
                                    )}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    {/* Manhunt Rules & Commands */}
                    <section className="space-y-3.5">
                      <h4 className="font-display text-base sm:text-lg font-semibold text-[#f4f1ea] flex items-center gap-2">
                        <span className="w-1.5 h-4 rounded-full bg-[#c5a059]" />
                        <span>Relic Manhunt Rules</span>
                      </h4>
                      <ul className="space-y-2.5 rounded-lg border border-white/[0.08] bg-[#0c1018] p-4">
                        <li className="text-xs sm:text-sm text-[#a3aab8] leading-relaxed flex gap-2.5">
                          <span className="text-[#c5a059] shrink-0">•</span>
                          <span>
                            <strong className="text-[#f4f1ea]">5-Minute Manhunt: </strong>
                            Claiming a Manhunt-enabled Relic triggers a 300-second server-wide Manhunt with coordinate leaks every 60 seconds.
                          </span>
                        </li>
                        <li className="text-xs sm:text-sm text-[#a3aab8] leading-relaxed flex gap-2.5">
                          <span className="text-[#c5a059] shrink-0">•</span>
                          <span>
                            <strong className="text-[#f4f1ea]">No Hiding or Escaping: </strong>
                            Relics cannot be stored in chests or ender chests during a Manhunt, escape commands are blocked, and logging out drops the Relic on the ground.
                          </span>
                        </li>
                        <li className="text-xs sm:text-sm text-[#a3aab8] leading-relaxed flex gap-2.5">
                          <span className="text-[#c5a059] shrink-0">•</span>
                          <span>
                            <strong className="text-[#f4f1ea]">48-Hour Offline Reclaim: </strong>
                            If a Relic holder stays offline for 48 hours, the Relic is automatically reclaimed for the server to fight over again.
                          </span>
                        </li>
                      </ul>

                      <div className="divide-y divide-white/[0.06] border border-white/[0.08] rounded-lg bg-[#0b0e16]">
                        {RELIC_COMMANDS.map((item) => (
                          <div
                            key={item.cmd}
                            className="p-3 flex items-start justify-between gap-4 hover:bg-white/[0.02]"
                          >
                            <div className="min-w-0">
                              <code className="font-mono text-xs sm:text-sm font-semibold text-[#e6ca85]">
                                {item.cmd}
                              </code>
                              <p className="mt-1 text-xs text-[#9aa2b1] leading-relaxed">
                                {item.desc}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => copyText(item.cmd, `relic-${item.cmd}`)}
                              aria-label={`Copy ${item.cmd}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded text-[#8a93a5] hover:text-white hover:bg-white/[0.08] shrink-0 cursor-pointer"
                            >
                              {copiedKey === `relic-${item.cmd}` ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                ) : (
                  /* Progression Category (Empty / Coming Soon) */
                  <div className="max-w-3xl h-full flex flex-col">
                    <div className="pb-5 border-b border-white/[0.08]">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-white/15 bg-white/[0.04] text-[10px] font-mono uppercase tracking-[0.16em] text-[#9aa2b1]">
                        Progression
                      </span>
                      <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[#f4f1ea]">
                        Progression Custom Items
                      </h3>
                    </div>

                    <div className="flex-1 flex flex-col items-center justify-center text-center py-16 px-4">
                      <div className="w-12 h-12 rounded-full border border-white/10 bg-white/[0.03] flex items-center justify-center mb-4">
                        <Lock className="w-5 h-5 text-[#7c8596]" />
                      </div>
                      <h4 className="font-display text-lg font-semibold text-[#f4f1ea]">
                        No Progression Items Yet
                      </h4>
                      <p className="mt-2 max-w-md text-xs sm:text-sm text-[#8a93a5] leading-relaxed">
                        Custom progression items will appear here as new tiers and milestones are added to Aurorium.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
