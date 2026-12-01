import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { Smartphone } from '../src/types/smartphone.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.resolve(__dirname, '../data/smartphones.json');

let cachedPhones: Smartphone[] | null = null;

/**
 * Loads the sample smartphone dataset from disk (with in-memory cache).
 * Designed cleanly so a MongoDB/MySQL adapter can drop in here without changing API routes.
 */
export function getAllSmartphones(): Smartphone[] {
  if (cachedPhones) {
    return cachedPhones;
  }

  const raw = fs.readFileSync(DATA_PATH, 'utf-8');
  const parsed = JSON.parse(raw) as Smartphone[];
  cachedPhones = parsed;
  return parsed;
}

export function getSmartphoneById(id: string): Smartphone | undefined {
  return getAllSmartphones().find((phone) => phone.id === id);
}
