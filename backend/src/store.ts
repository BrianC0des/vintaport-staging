import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createSeedData } from './seed';
import { StoreData } from './types';

const PRIMARY_STORE_PATH = path.resolve(__dirname, '../data/store.json');
const FALLBACK_STORE_PATH = path.join(os.tmpdir(), 'vintaport-store.json');

let activeStorePath: string | null = null;

function resolveWritablePath(): string {
  if (activeStorePath) {
    return activeStorePath;
  }

  try {
    const dir = path.dirname(PRIMARY_STORE_PATH);
    fs.mkdirSync(dir, { recursive: true });
    fs.accessSync(dir, fs.constants.W_OK);
    activeStorePath = PRIMARY_STORE_PATH;
    return activeStorePath;
  } catch {
    activeStorePath = FALLBACK_STORE_PATH;
    return activeStorePath;
  }
}

export function getStorePath(): string {
  return resolveWritablePath();
}

export function readStore(): StoreData {
  const storePath = resolveWritablePath();

  if (fs.existsSync(storePath)) {
    try {
      const raw = fs.readFileSync(storePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoreData>;
      if (
        Array.isArray(parsed.trips) &&
        Array.isArray(parsed.advisories) &&
        Array.isArray(parsed.portals) &&
        Array.isArray(parsed.reports)
      ) {
        return {
          trips: parsed.trips,
          advisories: parsed.advisories,
          portals: parsed.portals,
          reports: parsed.reports,
          lastSynced: typeof parsed.lastSynced === 'string' ? parsed.lastSynced : '13:10 PHT · 01 Dec 2026',
        };
      }
    } catch {
      // Corrupt or unreadable file — re-initialize from seed below.
    }
  }

  const seeded = createSeedData();
  writeStore(seeded);
  return seeded;
}

export function writeStore(data: StoreData): void {
  const storePath = resolveWritablePath();
  try {
    fs.mkdirSync(path.dirname(storePath), { recursive: true });
    fs.writeFileSync(storePath, JSON.stringify(data, null, 2), 'utf8');
  } catch {
    if (storePath !== FALLBACK_STORE_PATH) {
      activeStorePath = FALLBACK_STORE_PATH;
      fs.writeFileSync(FALLBACK_STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
    } else {
      throw new Error('Unable to write VintaPort store file.');
    }
  }
}

export function resetStore(): StoreData {
  const seeded = createSeedData();
  writeStore(seeded);
  return seeded;
}
