import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { getHudPluginDir } from './claude-config-dir.js';

export interface DeepSeekBalanceInfo {
  isAvailable: boolean;
  currency: string;
  totalBalance: string;
  grantedBalance: string;
  toppedUpBalance: string;
}

interface BalanceCacheEntry {
  balance: DeepSeekBalanceInfo | null;
  fetchedAt: number;
}

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 分钟缓存

function getCacheDir(): string {
  const homeDir = os.homedir();
  const pluginDir = getHudPluginDir(homeDir);
  return path.join(pluginDir, 'balance-cache');
}

function getCachePath(): string {
  return path.join(getCacheDir(), 'balance.json');
}

function readCache(): BalanceCacheEntry | null {
  try {
    const cachePath = getCachePath();
    if (!fs.existsSync(cachePath)) return null;
    const raw = fs.readFileSync(cachePath, 'utf-8');
    return JSON.parse(raw) as BalanceCacheEntry;
  } catch {
    return null;
  }
}

function writeCache(entry: BalanceCacheEntry): void {
  try {
    const cacheDir = getCacheDir();
    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }
    fs.writeFileSync(getCachePath(), JSON.stringify(entry), 'utf-8');
  } catch {
    // 缓存写入失败静默忽略
  }
}

function getApiKey(): string | undefined {
  return process.env.DEEPSEEK_API_KEY
    || process.env.ANTHROPIC_AUTH_TOKEN
    || undefined;
}

async function fetchDeepSeekBalance(): Promise<DeepSeekBalanceInfo | null> {
  const apiKey = getApiKey();
  if (!apiKey) return null;

  try {
    const response = await fetch('https://api.deepseek.com/user/balance', {
      headers: { 'Authorization': `Bearer ${apiKey}` },
    });

    if (!response.ok) return null;

    const data = (await response.json()) as {
      is_available: boolean;
      balance_infos: Array<{
        currency: string;
        total_balance: string;
        granted_balance: string;
        topped_up_balance: string;
      }>;
    };

    const cnyBalance = data.balance_infos?.find((b) => b.currency === 'CNY');
    const target = cnyBalance ?? data.balance_infos?.[0];
    if (!target) return null;

    return {
      isAvailable: data.is_available,
      currency: target.currency,
      totalBalance: target.total_balance,
      grantedBalance: target.granted_balance,
      toppedUpBalance: target.topped_up_balance,
    };
  } catch {
    return null;
  }
}

export async function getBalance(): Promise<DeepSeekBalanceInfo | null> {
  const apiKey = getApiKey();
  if (!apiKey) return null;

  const cached = readCache();
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.balance;
  }

  const balance = await fetchDeepSeekBalance();

  writeCache({ balance, fetchedAt: Date.now() });

  return balance;
}
