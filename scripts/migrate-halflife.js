#!/usr/bin/env node

/**
 * Migration script to add half_life_hours column to existing database
 * Parses freetext half_life values into normalized hours
 */

import Database from 'better-sqlite3';
import { parseHalfLifeToHours } from './half-life.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_FILE = path.join(__dirname, '..', 'data', 'drugbank.db');

console.log('[Migration] Adding half_life_hours column...');

const db = new Database(DB_FILE, { fileMustExist: true });

// Check if column already exists
const tableInfo = db.prepare("PRAGMA table_info(drugs)").all();
const hasColumn = tableInfo.some(col => col.name === 'half_life_hours');

if (hasColumn) {
  console.log('[Migration] Column half_life_hours already exists, updating values...');
} else {
  console.log('[Migration] Adding half_life_hours column...');
  db.exec('ALTER TABLE drugs ADD COLUMN half_life_hours REAL');
  db.exec('CREATE INDEX IF NOT EXISTS idx_half_life_hours ON drugs(half_life_hours)');
}

// Get all drugs with half_life data
const drugs = db.prepare('SELECT drugbank_id, half_life FROM drugs WHERE half_life IS NOT NULL').all();

console.log(`[Migration] Processing ${drugs.length} drugs with half-life data...`);

const updateStmt = db.prepare('UPDATE drugs SET half_life_hours = ? WHERE drugbank_id = ?');

let parsed = 0;
let failed = 0;

const updateAll = db.transaction(() => {
  for (const drug of drugs) {
    const hours = parseHalfLifeToHours(drug.half_life);
    updateStmt.run(hours, drug.drugbank_id);
    if (hours !== null) {
      parsed++;
    } else {
      failed++;
    }
  }
});

updateAll();

console.log(`[Migration] Successfully parsed: ${parsed}`);
console.log(`[Migration] Could not parse: ${failed}`);

// Show some examples
const examples = db.prepare(`
  SELECT drugbank_id, name, half_life, half_life_hours
  FROM drugs
  WHERE half_life_hours IS NOT NULL
  ORDER BY half_life_hours ASC
  LIMIT 10
`).all();

console.log('\n[Migration] Sample results (shortest half-lives):');
for (const ex of examples) {
  console.log(`  ${ex.name}: ${ex.half_life_hours.toFixed(2)} hours`);
}

db.close();
console.log('\n[Migration] Done!');
