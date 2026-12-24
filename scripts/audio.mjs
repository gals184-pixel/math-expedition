// Creates the Hebrew narration: phrases -> wav (Windows voice) -> mp3 in audio/.
// Only new or reworded phrases are created, so human recordings are kept. Use --all to recreate everything.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Mp3Encoder } from '@breezystack/lamejs';
import { STATIONS } from '../content/missions.js';
import { allPhrases, spoken } from '../content/texts.js';

const root = join(import.meta.dirname, '..');
const audio = join(root, 'audio');
const manifestFile = join(audio, 'phrases.csv');
const csv = (s) => `"${s.replaceAll('"', '""')}"`;
const line = (p) => `${p.id}.mp3,${csv(p.text)},${csv(spoken(p.text))}`;

const phrases = allPhrases(STATIONS);
const known = new Set(existsSync(manifestFile) ? readFileSync(manifestFile, 'utf8').split(/\r?\n/) : []);
const todo = phrases.filter((p) => process.argv.includes('--all') || !existsSync(join(audio, `${p.id}.mp3`)) || !known.has(line(p)));

function toMp3(wav) {
  let at = 12, rate = 0, pcm = null;
  while (at + 8 <= wav.length) {
    const id = wav.toString('latin1', at, at + 4);
    const size = wav.readUInt32LE(at + 4);
    if (id === 'fmt ') rate = wav.readUInt32LE(at + 12);
    if (id === 'data') { pcm = new Int16Array(Uint8Array.from(wav.subarray(at + 8, at + 8 + size)).buffer); break; }
    at += 8 + size + (size % 2);
  }
  // Trim silence at both ends so feedback starts at once.
  let a = 0, b = pcm.length;
  while (a < b && Math.abs(pcm[a]) < 200) a++;
  while (b > a && Math.abs(pcm[b - 1]) < 200) b--;
  pcm = pcm.subarray(Math.max(0, a - rate * 0.05), Math.min(pcm.length, b + Math.round(rate * 0.15)));
  const enc = new Mp3Encoder(1, rate, 40);
  const out = [];
  for (let i = 0; i < pcm.length; i += 1152) out.push(Buffer.from(enc.encodeBuffer(pcm.subarray(i, i + 1152))));
  out.push(Buffer.from(enc.flush()));
  return Buffer.concat(out);
}

if (todo.length) {
  const tmp = mkdtempSync(join(tmpdir(), 'math-expedition-'));
  try {
    const list = join(tmp, 'list.json');
    writeFileSync(list, JSON.stringify(todo.map((p) => ({ id: p.id, say: spoken(p.text) }))));
    execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(root, 'scripts/make-audio.ps1'), '-List', list, '-OutDir', tmp], { stdio: 'inherit' });
    for (const p of todo) writeFileSync(join(audio, `${p.id}.mp3`), toMp3(readFileSync(join(tmp, `${p.id}.wav`))));
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}
writeFileSync(manifestFile, '\uFEFF' + ['file,text,spoken', ...phrases.map(line)].join('\r\n'));
const ids = new Set(phrases.map((p) => `${p.id}.mp3`));
const unused = readdirSync(audio).filter((f) => f.endsWith('.mp3') && !ids.has(f));
console.log(`${todo.length} created, ${phrases.length} phrases in total.${unused.length ? ` No longer used: ${unused.join(', ')}` : ''}`);
