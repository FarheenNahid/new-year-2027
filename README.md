# A New Year surprise for Farheen Nahid — 2027

A responsive React + Vite greeting experience featuring a live countdown to midnight on 1 January 2027 (India Standard Time), canvas fireworks, a revealable heartfelt message, and an original bell-like musical loop generated in the browser.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Click **Sound off** to start the optional music (browsers require a user gesture for audio).

## Build

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

1. Create a GitHub repository and push this project.
2. In `vite.config.js`, set `base` to `'/YOUR-REPOSITORY-NAME/'` (create the file if needed):

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins: [react()], base: '/YOUR-REPOSITORY-NAME/' });
```

3. Run `npm run build` and publish the `dist` folder using GitHub Pages (GitHub Actions or a Pages deployment workflow).

The countdown uses the fixed India Standard Time offset (`+05:30`). The musical motif is synthesized locally; no audio file or third-party music service is needed.
