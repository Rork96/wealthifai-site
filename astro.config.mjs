// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Self-hosts the ElevenLabs audio worklets under /vendor/elevenlabs so they load under script-src 'self'.
// Done inside the Astro build (not only in an npm script) so it works whatever build command the host runs.
const require = createRequire(import.meta.url);
const worklets = () => {
  const lsr = dirname(require.resolve('@alexanderolsen/libsamplerate-js/package.json'));
  return [
    ['rawAudioProcessor.js', require.resolve('@elevenlabs/client/worklets/rawAudioProcessor.js')],
    ['audioConcatProcessor.js', require.resolve('@elevenlabs/client/worklets/audioConcatProcessor.js')],
    ['libsamplerate.worklet.js', join(lsr, 'dist', 'libsamplerate.worklet.js')],
  ];
};
const copyTo = (dir) => {
  mkdirSync(dir, { recursive: true });
  for (const [name, src] of worklets()) copyFileSync(src, join(dir, name));
};
const voiceWorklets = {
  name: 'voice-worklets',
  hooks: {
    'astro:config:setup': () => copyTo('public/vendor/elevenlabs'),
    'astro:build:done': ({ dir }) => copyTo(join(fileURLToPath(dir), 'vendor', 'elevenlabs')),
  },
};

export default defineConfig({
  site: 'https://wealthifai.xyz',
  trailingSlash: 'never',
  integrations: [sitemap(), voiceWorklets],
  vite: { plugins: [tailwindcss()] },
});
