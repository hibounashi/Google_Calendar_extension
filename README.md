# Chrona — Your Calendar, Your Space

**Chrona** is a calm, local-first customization studio for Google Calendar, delivered as both an **interactive web preview** and a **ready-to-load Chrome MV3 extension (`v1.4.0`)**.

Try themes, gradients, custom colors, local background photos, event card styles, fonts, hour spacing, weekend visibility, and current-time line accents in real time—then download the unpacked extension ZIP and install it in seconds.

---

## Features

- **Starter Looks**: One-tap presets including *Coastal Glass*, *Midnight Glass*, *Warm Paper*, *Deep Ocean*, *Sage Workspace*, *Lavender*, and *Rose*.
- **Canvas Customization**:
  - Soft solid **Tints** with richness slider
  - Multi-stop **Gradients** with live angle control
  - Local background **Photos** (automatically resized in the browser, never uploaded)
  - **Custom** solid color with grid opacity control
- **Cards & Fonts**:
  - Event corners: *Sharp*, *Default*, *Soft*, *Pill* (plus fine-tune slider)
  - Card surfaces: *Solid*, *Accent bar*, *Crisp rim*, *Frosted glass*
  - Fonts: *Default*, *Sans*, *Rounded*, *Editorial*, *Mono*
  - Opacity, title size, soft shadow, and outline toggles
- **Theme & Accents**: *Light*, *Dark*, and *System* modes that style both the calendar and the Studio panel cohesively.
- **Layout & Focus**:
  - Hour spacing presets (*Compact*, *Normal*, *Tall*) and slider
  - Show/hide weekends and adjustable weekend tint
  - Past-event dimming
  - Custom current-time line color, thickness, and glow
  - Clean View focus mode (collapses the sidebar)
- **Shareable Look Codes**: Lossless `CHRONA1:...` import/export with inline validation.
- **Keyboard Shortcuts**:
  - `Alt+S` — Open or close Chrona Studio
  - `Alt+Z` — Toggle Clean View
  - `Alt+N` — Jump to Today
  - `Escape` — Close open panels or popovers
- **Privacy First**: Zero OAuth, zero tracking, zero external network calls, and zero calendar event data read or stored.

---

## Install the Chrome Extension

1. Download `chrona-extension-v1.4.0.zip` from the **Extension** button inside the web app (or use the ready-to-load folder at `public/chrona-extension/`).
2. Unzip the archive into a normal folder (you should see `manifest.json` inside it).
3. Open `chrome://extensions` in Chrome, Edge, or Brave.
4. Enable **Developer mode** in the top-right corner.
5. Click **Load unpacked** and select the unzipped folder containing `manifest.json`.
6. Open [Google Calendar](https://calendar.google.com) and click the **Chrona** button in the toolbar or press `Alt+S`.

---

## What Was Fixed in v1.4.0

- Chrona Studio now adapts cleanly to both Light and Dark mode.
- Repaired the view-switcher matcher regex and clamped toolbar pill positioning.
- Wired Hour height spacing and past-event dimming directly to the calendar grid.
- Complete lossless Look Code (`CHRONA1:...`) import/export with inline error messages.
- Client-side photo resizing to prevent Chrome storage quota failures.
- Bundled valid PNG icons (`16px`, `48px`, `128px`) so *Load unpacked* works on the first try.
- Debounced storage writes for smoother slider dragging and added proper ARIA accessibility attributes.

---

## Local Development

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Run unit tests
npx tsx --test src/lib/chronaTheme.test.ts src/lib/zipBuilder.test.ts

# Type-check and build for production
npm run lint
npm run build
```

---

## Deploy to Netlify

This repository includes a preconfigured [`netlify.toml`](./netlify.toml):

- **Build command**: `npm run build`
- **Publish directory**: `dist`

To publish:
1. Push this repository to GitHub.
2. Go to [app.netlify.com](https://app.netlify.com), click **Add new site → Import an existing project**, and select your GitHub repo.
3. Netlify will auto-detect `netlify.toml`—click **Deploy site**.

---

## Project Structure

```text
├── public/
│   ├── chrona-extension/          # Ready-to-load unpacked Chrome MV3 extension
│   └── chrona-extension-v1.4.0.zip
├── src/
│   ├── components/
│   │   ├── CalendarPreview.tsx    # Live Google Calendar simulator
│   │   ├── StudioPanel.tsx        # Accessible light/dark customization panel
│   │   └── ExtensionModal.tsx     # Download, fixes list, & interactive popup preview
│   ├── lib/
│   │   ├── chronaTheme.ts         # Shared presets, color math, validation, Look Codes
│   │   ├── demoEvents.ts          # Sample week events and date helpers
│   │   ├── extensionBundle.ts     # Chrome MV3 v1.4.0 source generator
│   │   ├── zipBuilder.ts          # Zero-dependency ZIP & PNG icon generator
│   │   ├── chronaTheme.test.ts    # Unit tests for theme & codec logic
│   │   └── zipBuilder.test.ts     # Unit tests for PNG icons & ZIP export
│   ├── App.tsx                    # App shell, persistence, shortcuts, undo toast
│   ├── index.css                  # Tailwind CSS v4 styles
│   └── main.tsx
├── netlify.toml                   # Netlify build & SPA routing config
└── package.json
```

---

## License

Apache-2.0
