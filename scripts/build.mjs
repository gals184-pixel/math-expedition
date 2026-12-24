// Packs everything, including audio and drawings, into dist/math-expedition.html
import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { STATIONS } from '../content/missions.js';
import { allPhrases } from '../content/texts.js';

const root = join(import.meta.dirname, '..');
const phrases = allPhrases(STATIONS);
const missing = phrases.filter((p) => !existsSync(join(root, 'audio', `${p.id}.mp3`)));
if (missing.length) throw new Error(`Missing audio, run "npm run audio": ${missing.map((p) => p.id).join(', ')}`);

const audioPlugin = {
  name: 'audio',
  setup(b) {
    b.onResolve({ filter: /^virtual:audio$/ }, (a) => ({ path: a.path, namespace: 'audio' }));
    b.onLoad({ filter: /.*/, namespace: 'audio' }, () => ({
      contents: `export default ${JSON.stringify(Object.fromEntries(phrases.map((p) =>
        [p.id, `data:audio/mpeg;base64,${readFileSync(join(root, 'audio', `${p.id}.mp3`), 'base64')}`])))}`,
    }));
  },
};
const js = await build({ entryPoints: [join(root, 'src/app.js')], bundle: true, minify: true, write: false, charset: 'utf8', target: ['safari16', 'chrome107'], loader: { '.svg': 'text' }, plugins: [audioPlugin] });
const css = await build({ entryPoints: [join(root, 'src/styles.css')], minify: true, write: false, target: ['safari16', 'chrome107'] });
const html = readFileSync(join(root, 'src/index.html'), 'utf8')
  .replace('/*CSS*/', () => css.outputFiles[0].text)
  .replace('/*JS*/', () => js.outputFiles[0].text.replaceAll('</script', '<\\/script'));
if (/https?:\/\//.test(html)) throw new Error('The game must not refer to network addresses.');
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/math-expedition.html'), html);
console.log(`dist/math-expedition.html ${(html.length / 1e6).toFixed(1)} MB`);
