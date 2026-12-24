import { AUDIO } from '../content/assets.js';

// One shared player: starting a sentence always stops the one before it.
const player = new Audio();
let finish = null;

export function stop() {
  player.pause();
  finish?.(false);
}

// Resolves true when the sentence ended, false when something else interrupted it.
export function say(phrase) {
  stop();
  return new Promise((resolve) => {
    let timer;
    const done = (completed) => {
      if (finish !== done) return;
      finish = null;
      clearTimeout(timer);
      player.onended = player.onerror = null;
      resolve(completed);
    };
    finish = done;
    // Without sound (blocked or missing file) keep a readable pace instead of getting stuck.
    const silent = () => { if (finish === done) timer = setTimeout(() => done(true), 900 + phrase.text.length * 65); };
    if (!AUDIO[phrase.id]) return silent();
    player.onended = () => done(true);
    player.onerror = silent;
    player.src = AUDIO[phrase.id];
    player.play().catch((e) => { if (e.name !== 'AbortError') silent(); });
  });
}
