import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import Database from 'better-sqlite3';

test('rank ATC-only matches before applying the limit', { timeout: 10000 }, async t => {
  const root = fs.mkdtempSync(path.resolve('.similarity-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'data'));
  fs.mkdirSync(path.join(root, 'build'));
  const module = path.join(root, 'build/drugbank-parser-sqlite.js');
  fs.copyFileSync('build/drugbank-parser-sqlite.js', module);
  const db = new Database(path.join(root, 'data/drugbank.db'));
  db.exec('CREATE TABLE drugs (drugbank_id TEXT PRIMARY KEY, targets TEXT, categories TEXT, atc_codes TEXT)');
  const insert = db.prepare("INSERT INTO drugs VALUES (?, '[]', ?, ?)");
  db.transaction(() => {
    insert.run('reference', '["shared"]', '["A01AA01"]');
    for (let i = 0; i < 501; i++) insert.run(String(i), '["shared","extra"]', '[]');
    insert.run('atc', '[]', '["A01AA02"]');
  })();
  db.close();
  const { findSimilarDrugs } = await import(pathToFileURL(module));
  const [best] = await findSimilarDrugs('reference', 1);
  assert.equal(best.drug.drugbank_id, 'atc');
  assert.equal(best.similarity_score, 0.2);
  assert.equal((await findSimilarDrugs('atc'))[0].drug.drugbank_id, 'reference');
});
