<div align="center">

# Chrona

**A calm, local-first customization studio for Google Calendar.**

Style your calendar with refined themes, gradients, local background photos, event card surfaces, custom typography, and focus controls — without OAuth, tracking, or external servers.

[![Version](https://img.shields.io/badge/version-1.4.1-0F766E?style=flat-square)](./public/chrona-extension/manifest.json)
[![Chrome MV3](https://img.shields.io/badge/chrome-manifest%20v3-1E293B?style=flat-square&logo=googlechrome&logoColor=white)](./public/chrona-extension/manifest.json)
[![Local-First](https://img.shields.io/badge/privacy-local--first-065F46?style=flat-square)](#privacy--security)
[![License](https://img.shields.io/badge/license-Apache%202.0-475569?style=flat-square)](#license)

[Overview](#overview) · [Features](#features) · [Extension Install](#installing-the-chrome-extension) · [Shortcuts](#keyboard-shortcuts) · [Development](#development) · [Deployment](#deployment) · [Privacy](#privacy--security)

</div>

---

## Overview

This repository ships two synchronized artifacts:

1. **Chrona Studio (Web App)** — An interactive Google Calendar simulator and customization workbench built with React, TypeScript, Vite, and Tailwind CSS. Preview every theme, card style, font, and layout change in real time, share Look Codes, test the extension popup, and download the packaged extension.
2. **Chrona Extension (Chrome MV3 `v1.4.1`)** — A lightweight, Trusted-Types-safe browser extension for `calendar.google.com` located under [`public/chrona-extension/`](./public/chrona-extension/) and pre-packaged as [`public/chrona-extension-v1.4.1.zip`](./public/chrona-extension-v1.4.1.zip).

---

## Features

| Area | Capabilities |
| :--- | :--- |
| **Starter Looks** | One-click curated themes: *Coastal Glass*, *Midnight Glass*, *Warm Paper*, *Deep Ocean*, *Sage Workspace*, *Lavender*, and *Rose*. |
| **Canvas** | Soft solid tints with richness control, multi-stop gradients with angle slider, custom solid backgrounds with grid opacity, and local background photos (resized client-side). |
| **Event Cards** | Four corner presets (*Sharp*, *Default*, *Soft*, *Pill*) with fine-tuned radius slider, four surface modes (*Solid*, *Accent bar*, *Crisp rim*, *Frosted glass*), opacity, title size, soft shadow, and outline toggles. |
| **Typography** | Visual font picker (*Default*, *Sans*, *Rounded*, *Editorial*, *Mono*) applied cleanly across the calendar UI. |
| **Theme Modes** | Unified *Light*, *Dark*, and *System* appearance modes that style both Google Calendar and the Chrona Studio panel together. |
| **Layout & Focus** | Adjustable hour row height (*Compact*, *Normal*, *Tall*, slider, or `Alt + wheel` zoom), grid line opacity, weekend visibility and tinting, past-event dimming, customizable current-time indicator (color, thickness, glow), and *Clean View* sidebar toggle. |
| **Look Codes** | Lossless `CHRONA1:...` export/import covering theme, card, font, weekend, and time-line preferences with inline validation. |
| **Safety & UX** | Debounced storage persistence, graceful storage-quota alerts, production error boundary with recovery controls, ARIA roles/labels, and one-click *Reset all* with Undo. |

---

## Installing the Chrome Extension

Works on Google Chrome, Microsoft Edge, Brave, and other Chromium-based browsers.

1. Download **`chrona-extension-v1.4.1.zip`** using the **Extension** button inside the web app, or copy it from [`public/chrona-extension-v1.4.1.zip`](./public/chrona-extension-v1.4.1.zip).
2. Extract the archive into a permanent folder (confirm that `manifest.json` sits directly inside it).
3. Navigate to `chrome://extensions` and enable **Developer mode**.
4. Click **Load unpacked** and select the extracted folder (or select `public/chrona-extension/` directly from a cloned copy of this repo).
5. Open [Google Calendar](https://calendar.google.com) and click the **Chrona** button in the top toolbar or press `Alt+S`.

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Alt + S` | Open or close Chrona Studio |
| `Alt + Z` | Toggle Clean View (hide/show sidebar) |
| `Alt + N` | Jump to Today |
| `Escape` | Close open panel, dialog, or event popover |

---

## Project Structure

```text
.
├── public/
│   ├── chrona-extension/           # Unpacked Chrome MV3 extension (v1.4.1)
│   │   ├── content/                # Adapter, observer, style manager, Shadow DOM UI
│   │   ├── icons/                  # Bundled 16px, 48px, and 128px PNG icons
│   │   ├── styles/                 # Base extension stylesheet
│   │   ├── manifest.json
│   │   ├── popup.html
│   │   ├── popup.js
│   │   └── service-worker.js
│   └── chrona-extension-v1.4.1.zip # Pre-built downloadable extension archive
├── src/
│   ├── components/
│   │   ├── CalendarPreview.tsx     # Interactive Day / Week / Month calendar simulator
│   │   ├── ErrorBoundary.tsx       # Production fallback UI with reload & reset recovery
│   │   ├── StudioPanel.tsx         # Light/dark-adaptive customization panel
│   │   └── ExtensionModal.tsx      # ZIP download, v1.4.1 changelog, and popup preview
│   ├── lib/
│   │   ├── chronaTheme.ts          # Theme types, presets, color math, Look Code codec
│   │   ├── demoEvents.ts           # Relative week fixtures and date utilities
│   │   ├── extensionBundle.ts      # Single-source generator for the MV3 extension
│   │   ├── zipBuilder.ts           # Zero-dependency ZIP packer & PNG icon generator
│   │   ├── chronaTheme.test.ts     # Unit tests for theme math, sanitizer, and codecs
│   │   └── zipBuilder.test.ts      # Unit tests for PNG signatures and ZIP structure
│   ├── App.tsx                     # Root workspace, persistence, shortcuts, undo toast
│   ├── index.css                   # Tailwind CSS v4 entry and control styling
│   └── main.tsx
├── netlify.toml                    # Netlify build configuration & SPA redirects
├── index.html
├── package.json
└── tsconfig.json
```

---

## Development

### Prerequisites

- **Node.js** 18+ (20+ recommended)
- **npm** 9+

### Commands

```bash
# Install dependencies
npm install

# Start the local dev server (http://localhost:3000)
npm run dev

# Run unit tests
npx tsx --test src/lib/chronaTheme.test.ts src/lib/zipBuilder.test.ts

# Type-check source files
npm run lint

# Build for production
npm run build

# Preview the production bundle locally
npm run preview
```

---

## Deployment

### Netlify

This repository includes a ready-to-use [`netlify.toml`](./netlify.toml):

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

1. Push this repository to GitHub.
2. In [Netlify](https://app.netlify.com), select **Add new site → Import an existing project**.
3. Choose the repository — Netlify detects `netlify.toml` automatically.
4. Click **Deploy site**.

Because `public/chrona-extension-v1.4.1.zip` lives in `public/`, Vite copies it straight to `dist/` so the in-app download link works out of the box in production.

---

## Privacy & Security

Chrona is designed to be strictly local-first:

- **No OAuth or Google API access** — Chrona only applies cosmetic CSS layered over semantic ARIA regions in the DOM.
- **No data collection or telemetry** — Zero analytics, trackers, or outbound network requests.
- **Local storage only** — Preferences and optional background photos stay inside `chrome.storage.local` (extension) or `localStorage` (web preview).
- **Content Security Policy safe** — The extension injects its UI inside an isolated Shadow DOM without `innerHTML` usage to comply with Google Calendar's Trusted Types policy.
- **Minimal permissions** — Requests only `storage`, `scripting` (for live activation on already-open tabs), and host access scoped strictly to `https://calendar.google.com/*`.

---

## Release Highlights (`v1.4.1`)

- **Preserved panel scroll position** — Editing controls or toggling switches near the bottom of Chrona Studio no longer jumps the panel back to the top.
- **Full Google Calendar Layout support** — Fixed vertical scaling (`syncHourHeight` scales hour rows, events, and the current-time line together), reliable past-event dimming (`data-chrona-past`), and full current-time indicator bar + dot styling (color, thickness, and glow).
- **New Layout controls** — Added a **Grid lines** opacity slider (`20%–100%`) and **Alt + wheel zoom** toggle in both the web studio and Chrome extension.
- **Production hardening** — Added a React `ErrorBoundary` with reload and settings-reset recovery, visible storage-quota error banners inside the extension, and exact `1%` slider stepping for Card and Past event opacity.
- **Dark mode & Look Codes** — Full Dark / Light / System parity across Studio and popup, lossless `CHRONA1:...` codes, client-side photo resizing, bundled `16/48/128px` PNG icons, and debounced storage writes.

---

## Contributing

Contributions are welcome. Please keep changes minimal, well-typed, and covered by unit tests where pure logic is modified:

1. Fork the repository and create a feature branch.
2. Run `npx tsx --test src/lib/chronaTheme.test.ts src/lib/zipBuilder.test.ts`, `npm run lint`, and `npm run build`.
3. Open a pull request describing the change and how it was verified.

---

## License

Licensed under the **Apache License 2.0**.
