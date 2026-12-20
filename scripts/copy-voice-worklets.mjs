// Copies the ElevenLabs audio worklets into public/ so they load same-origin under script-src 'self'.
// Runs as part of "build" and "dev" in package.json, so they always match the installed SDK version.
import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const out = 'public/vendor/elevenlabs';
mkdirSync(out, { recursive: true });

for (const f of ['rawAudioProcessor.js', 'audioConcatProcessor.js']) {
  copyFileSync(require.resolve(`@elevenlabs/client/worklets/${f}`), join(out, f));
}

const lsr = dirname(require.resolve('@alexanderolsen/libsamplerate-js/package.json'));
copyFileSync(join(lsr, 'dist', 'libsamplerate.worklet.js'), join(out, 'libsamplerate.worklet.js'));
console.log('voice worklets copied to', out);
