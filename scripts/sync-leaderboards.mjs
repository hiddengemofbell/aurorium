#!/usr/bin/env node
/**
 * Syncs live Aurorium Survival leaderboard data (The Richest, Top Clans, Most Wanted)
 * from the ATBP Hosting (Pterodactyl) Client API into src/data/leaderboards.json.
 *
 * Usage:
 *   PTERODACTYL_API_KEY=... node scripts/sync-leaderboards.mjs
 *   (or automatically loads from .env / C:\Users\moral\.gemini\pterodactyl.json locally)
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'src', 'data', 'leaderboards.json');

dotenv.config({ path: path.join(ROOT_DIR, '.env') });

const PANEL_URL = (
  process.env.PTERODACTYL_PANEL_URL || 'https://panel.atbphosting.com'
).replace(/\/+$/, '');
const SERVER_ID = process.env.PTERODACTYL_SERVER_ID || '72a7567d';

async function resolveApiKey() {
  if (process.env.PTERODACTYL_API_KEY) {
    return process.env.PTERODACTYL_API_KEY.trim();
  }
  // Local developer fallback (never committed to git)
  const localConfigPath = path.join(os.homedir(), '.gemini', 'pterodactyl.json');
  try {
    const raw = await fs.readFile(localConfigPath, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed.api_key) return String(parsed.api_key).trim();
  } catch {
    // Ignore missing local config
  }
  throw new Error(
    'Missing PTERODACTYL_API_KEY environment variable. Set it in .env or GitHub Actions Secrets.'
  );
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let nextIndex = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIndex < items.length) {
      const idx = nextIndex++;
      results[idx] = await fn(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return results;
}

function stripBedrockPrefix(name) {
  return name.startsWith('.') ? name.slice(1) : name;
}

function formatMoney(amount) {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

function createApiClient(apiKey) {
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    Accept: 'application/json',
    'User-Agent': 'AuroriumLeaderboardSync/1.0',
  };

  async function listDirectory(dir) {
    const allEntries = [];
    let page = 1;
    while (true) {
      const url = `${PANEL_URL}/api/client/servers/${SERVER_ID}/files/list?directory=${encodeURIComponent(dir)}&page=${page}`;
      const res = await fetch(url, { headers });
      if (!res.ok) {
        throw new Error(`Failed to list ${dir} (HTTP ${res.status})`);
      }
      const data = await res.json();
      const entries = data?.entries?.data ?? data?.data?.map((d) => d.attributes) ?? [];
      if (!entries.length) break;
      allEntries.push(...entries);
      const total = data?.entries?.total ?? entries.length;
      const perPage = data?.entries?.per_page ?? entries.length;
      if (page * perPage >= total) break;
      page += 1;
    }
    return allEntries;
  }

  async function readFile(filePath) {
    const url = `${PANEL_URL}/api/client/servers/${SERVER_ID}/files/contents?file=${encodeURIComponent(filePath)}`;
    const res = await fetch(url, { headers });
    if (!res.ok) {
      throw new Error(`Failed to read ${filePath} (HTTP ${res.status})`);
    }
    return res.text();
  }

  async function readBinary(filePath) {
    const url = `${PANEL_URL}/api/client/servers/${SERVER_ID}/files/contents?file=${encodeURIComponent(filePath)}`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'User-Agent': 'AuroriumLeaderboardSync/1.0',
      },
    });
    if (!res.ok) {
      throw new Error(`Failed to download ${filePath} (HTTP ${res.status})`);
    }
    return Buffer.from(await res.arrayBuffer());
  }

  return { listDirectory, readFile, readBinary };
}

function parseEssentialsUser(uuid, yamlText) {
  const nameMatch = yamlText.match(/^last-account-name:\s*['"]?([^\r\n'"]+)['"]?/m);
  const moneyMatch = yamlText.match(/^money:\s*['"]?([0-9.eE+-]+)['"]?/m);
  const exemptMatch = yamlText.match(/^baltop-exempt:\s*(true|false)/m);
  const npcMatch = yamlText.match(/^npc:\s*(true|false)/m);

  const name = nameMatch ? nameMatch[1].trim() : null;
  const money = moneyMatch ? Number(moneyMatch[1]) : 0;
  const baltopExempt = exemptMatch ? exemptMatch[1] === 'true' : false;
  const isNpc = npcMatch ? npcMatch[1] === 'true' : false;

  return { uuid, name, money: Number.isFinite(money) ? money : 0, baltopExempt, isNpc };
}

function parseBetterTeam(yamlText) {
  const nameMatch = yamlText.match(/^name:\s*['"]?([^\r\n'"]+)['"]?/m);
  const scoreMatch = yamlText.match(/^score:\s*(-?\d+)/m);
  const levelMatch = yamlText.match(/^level:\s*(\d+)/m);
  const descMatch = yamlText.match(/^description:\s*['"]?([^\r\n'"]*)['"]?/m);

  const players = [];
  const playersBlock = yamlText.match(/^players:\s*\r?\n((?:\s*-\s*[^\r\n]+\r?\n?)*)/m);
  if (playersBlock) {
    const lines = playersBlock[1].split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*-\s*([0-9a-fA-F-]+),([A-Z]+)/);
      if (m) {
        players.push({ uuid: m[1].toLowerCase(), role: m[2] });
      }
    }
  }

  return {
    name: nameMatch ? nameMatch[1].trim() : 'Unknown',
    description: descMatch ? descMatch[1].trim() : '',
    score: scoreMatch ? Number(scoreMatch[1]) : 0,
    level: levelMatch ? Number(levelMatch[1]) : 1,
    players,
  };
}

function parseBounties(yamlText) {
  const active = [];
  const blocks = yamlText.split(/\r?\n  (?=[0-9a-fA-F-]{36}:)/);
  for (const block of blocks) {
    const statusMatch = block.match(/status:\s*([A-Z]+)/);
    if (!statusMatch || statusMatch[1] !== 'ACTIVE') continue;
    const targetMatch = block.match(/target_name:\s*['"]?([^\r\n'"]+)['"]?/);
    const placedByMatch = block.match(/placed_by_name:\s*['"]?([^\r\n'"]+)['"]?/);
    const reasonMatch = block.match(/reason:\s*['"]?([^\r\n'"]*)['"]?/);
    if (targetMatch) {
      active.push({
        targetName: targetMatch[1].trim(),
        placedBy: placedByMatch ? placedByMatch[1].trim() : 'Anonymous',
        reason: reasonMatch ? reasonMatch[1].trim() : 'Active Contract',
      });
    }
  }
  return active;
}

async function main() {
  const apiKey = await resolveApiKey();
  const api = createApiClient(apiKey);

  let users = [];
  console.log(`[sync] Fetching ExcellentEconomy database from ${SERVER_ID}...`);
  try {
    const dbBuffer = await api.readBinary('plugins/ExcellentEconomy/data.db');
    const tmpDbPath = path.join(os.tmpdir(), `aurorium-economy-${Date.now()}.db`);
    await fs.writeFile(tmpDbPath, dbBuffer);
    try {
      const db = new DatabaseSync(tmpDbPath, { readOnly: true });
      const rows = db
        .prepare('SELECT uuid, name, money, hiddenFromTops FROM excellenteconomy_users')
        .all();
      db.close();
      users = rows
        .filter((r) => r.uuid && r.name)
        .map((r) => ({
          uuid: String(r.uuid).toLowerCase(),
          name: String(r.name).trim(),
          money: Number.isFinite(Number(r.money)) ? Number(r.money) : 0,
          baltopExempt: Boolean(r.hiddenFromTops),
          isNpc: false,
        }));
    } finally {
      await fs.rm(tmpDbPath, { force: true }).catch(() => {});
    }
  } catch (err) {
    console.log(`[sync] ExcellentEconomy unavailable (${err.message}), falling back to Essentials...`);
    const userFiles = (await api.listDirectory('plugins/Essentials/userdata')).filter((e) =>
      e.name.endsWith('.yml')
    );
    users = (
      await mapLimit(userFiles, 8, async (entry) => {
        const uuid = entry.name.replace(/\.yml$/i, '').toLowerCase();
        try {
          const content = await api.readFile(`plugins/Essentials/userdata/${entry.name}`);
          return parseEssentialsUser(uuid, content);
        } catch {
          return null;
        }
      })
    ).filter((u) => u && u.name && !u.isNpc);
  }

  const uuidToName = new Map(users.map((u) => [u.uuid, u.name]));
  try {
    const rawCache = await api.readFile('usercache.json');
    const cacheEntries = JSON.parse(rawCache);
    if (Array.isArray(cacheEntries)) {
      for (const entry of cacheEntries) {
        if (entry?.uuid && entry?.name && !uuidToName.has(entry.uuid.toLowerCase())) {
          uuidToName.set(entry.uuid.toLowerCase(), String(entry.name).trim());
        }
      }
    }
  } catch {
    // Optional usercache.json
  }
  console.log(`[sync] Loaded ${users.length} economy profiles (${uuidToName.size} total known players).`);

  console.log(`[sync] Fetching BetterTeams clan info...`);
  const teamFiles = (await api.listDirectory('plugins/BetterTeams/teamInfo')).filter((e) =>
    e.name.endsWith('.yml')
  );

  const teams = (
    await mapLimit(teamFiles, 8, async (entry) => {
      try {
        const content = await api.readFile(`plugins/BetterTeams/teamInfo/${entry.name}`);
        return parseBetterTeam(content);
      } catch {
        return null;
      }
    })
  ).filter(Boolean);

  // Map each player UUID -> Clan label (hide leader role)
  const uuidToClan = new Map();
  for (const team of teams) {
    for (const p of team.players) {
      uuidToClan.set(p.uuid, team.name);
    }
  }
  console.log(`[sync] Loaded ${teams.length} clans.`);

  // 1. THE RICHEST (Top 10)
  const richestEntries = users
    .filter((u) => !u.baltopExempt && u.money > 0)
    .sort((a, b) => b.money - a.money)
    .slice(0, 10)
    .map((u, idx) => {
      const rank = idx + 1;
      const subMetric =
        rank <= 3
          ? `Rank #${rank} All-Time`
          : rank <= 5
            ? 'Top 5 Economy'
            : rank <= 7
              ? 'Top Trader'
              : 'Active Trader';
      return {
        rank,
        name: u.name,
        avatarUser: stripBedrockPrefix(u.name),
        secondaryLabel: uuidToClan.get(u.uuid) || 'Solo Nomad',
        metricDisplay: formatMoney(u.money),
        subMetric,
      };
    });

  // 2. TOP CLANS (Top 10)
  const clanEntries = teams
    .filter((t) => t.players.length > 0)
    .sort((a, b) => b.score - a.score || b.players.length - a.players.length)
    .slice(0, 10)
    .map((t, idx) => {
      const memberLabel = `${t.players.length} ${t.players.length === 1 ? 'Member' : 'Members'}`;
      const metricDisplay =
        t.score > 0 ? `${t.score} Score` : t.players.length >= 5 ? memberLabel : `Level ${t.level}`;
      const subMetric =
        idx === 0
          ? 'Top Raid Score'
          : t.players.length >= 10
            ? 'Largest Faction'
            : t.score > 0
              ? 'Active Clan'
              : 'Active Guild';

      return {
        rank: idx + 1,
        name: t.name,
        avatarUser: '',
        secondaryLabel: '',
        metricDisplay,
        subMetric,
      };
    });

  // 3. MOST WANTED (Active Bounties + Top PvP Slayers from world/stats)
  console.log(`[sync] Fetching AuroriumBounties & PvP kill stats...`);
  let activeBounties = [];
  try {
    const bountyYaml = await api.readFile('plugins/AuroriumBounties/bounties.yml');
    activeBounties = parseBounties(bountyYaml);
  } catch {
    // No active bounties file
  }

  let statEntries = [];
  let statsDir = 'world/players/stats';
  let statFiles = [];
  try {
    statFiles = (await api.listDirectory(statsDir)).filter((e) => e.name.endsWith('.json'));
  } catch {
    statsDir = 'world/stats';
    try {
      statFiles = (await api.listDirectory(statsDir)).filter((e) => e.name.endsWith('.json'));
    } catch {
      statFiles = [];
    }
  }

  if (statFiles.length > 0) {
    const parsedStats = await mapLimit(statFiles, 8, async (entry) => {
      const uuid = entry.name.replace(/\.json$/i, '').toLowerCase();
      const name = uuidToName.get(uuid);
      if (!name) return null;
      try {
        const raw = await api.readFile(`${statsDir}/${entry.name}`);
        const json = JSON.parse(raw);
        const kills = json?.stats?.['minecraft:custom']?.['minecraft:player_kills'] ?? 0;
        const deaths = json?.stats?.['minecraft:custom']?.['minecraft:deaths'] ?? 0;
        return { uuid, name, kills, deaths };
      } catch {
        return null;
      }
    });
    statEntries = parsedStats
      .filter((s) => s && s.kills > 0)
      .sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);
  }

  const wantedEntries = [];
  const seenWanted = new Set();

  for (const b of activeBounties) {
    if (wantedEntries.length >= 10) break;
    seenWanted.add(b.targetName.toLowerCase());
    wantedEntries.push({
      rank: wantedEntries.length + 1,
      name: b.targetName,
      avatarUser: stripBedrockPrefix(b.targetName),
      secondaryLabel: `Contract by ${b.placedBy}`,
      metricDisplay: 'ACTIVE BOUNTY',
      subMetric: b.reason ? `Reason: ${b.reason}` : 'Live Headhunt',
    });
  }

  for (const s of statEntries) {
    if (wantedEntries.length >= 10) break;
    if (seenWanted.has(s.name.toLowerCase())) continue;
    seenWanted.add(s.name.toLowerCase());
    wantedEntries.push({
      rank: wantedEntries.length + 1,
      name: s.name,
      avatarUser: stripBedrockPrefix(s.name),
      secondaryLabel: uuidToClan.get(s.uuid) || 'Solo Hunter',
      metricDisplay: `${s.kills} ${s.kills === 1 ? 'Kill' : 'Kills'}`,
      subMetric: s.kills >= 10 ? 'Top Outlaw Slayer' : 'Confirmed PvP Kills',
    });
  }

  const payload = {
    lastUpdated: new Date().toISOString(),
    boards: {
      richest: {
        label: 'The Richest',
        metricHeader: 'Balance',
        secondaryHeader: 'Clan',
        entries: richestEntries,
      },
      clans: {
        label: 'Top Clans',
        metricHeader: 'Clan Power',
        secondaryHeader: '',
        entries: clanEntries,
      },
      bounties: {
        label: 'Most Wanted',
        metricHeader: 'Bounty / Kills',
        secondaryHeader: 'Contract / Clan',
        entries: wantedEntries,
      },
    },
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(
    `[sync] Wrote ${OUTPUT_PATH} (${richestEntries.length} richest, ${clanEntries.length} clans, ${wantedEntries.length} wanted).`
  );
}

main().catch((err) => {
  console.error('[sync] Error:', err.message);
  process.exit(1);
});
