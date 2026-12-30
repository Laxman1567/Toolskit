# ToolsKit

**839 private browser tools, one tidy index.**

ToolsKit is a privacy-first browser utility suite built with React, TypeScript, Vite, and Tailwind CSS. Every tool runs locally in your browser with zero file uploads.

- **Repository:** [github.com/Laxman1567/Toolskit](https://github.com/Laxman1567/Toolskit)
- **Live Site (GitHub Pages):** [laxman1567.github.io/Toolskit](https://laxman1567.github.io/Toolskit/)
- **Creator on X:** [@_Nachindhaa](https://x.com/_Nachindhaa)

## Categories

ToolsKit organizes **839 unique tools** across **10 categories** and **69 subcategories** (919 indexed routes):

| Category | Examples |
| --- | --- |
| **PDF** | Merge, split, rotate, and inspect PDF metadata (`pdf-lib`) |
| **Image** | Compress, resize, convert, filters, watermark, and crop studio |
| **Data** | CSV ↔ JSON conversion and structured data utilities |
| **Design** | Color picker & shades, contrast checker, gradients, SVG optimizer |
| **Media** | Browser media player and Web Audio tone tester |
| **Business** | Invoice builder and margin calculators |
| **Money** | EMI, compound interest, percentage, and tip calculators |
| **Math & Science** | Scientific & unit conversion utilities |
| **Everyday** | QR code generator (`qrcode`), word counter, case & diff tools |
| **Developer** | JSON formatter, Base64, URL encoder, regex, UUID, JWT, hash, password generator |

## Highlights

- **100% browser-local** — Files and inputs stay on your device.
- **Sticky split workspace** — Fixed left category sidebar paired with an independently scrollable 4-column tool grid.
- **Live tool workbenches** — 28 dedicated built-in tools plus native interactive workbenches with tool-specific attributes for every catalog entry.
- **Customizable interface** — Light & Dark themes, 5 accent color presets (Emerald, Cyan, Amber, Violet, Coral), optional dotted background, and compact card mode.
- **Multi-language UI** — Switch between English, Telugu, Hindi, Spanish, French, German, and Japanese.
- **Link Index & Favorites** — Save favorite tools locally, view recently opened items, and export the route index as TXT, CSV, or JSON.
- **Keyboard shortcut** — Press `/` anywhere to jump straight to search.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** + **Tailwind CSS v4**
- **Lucide React** icons
- **pdf-lib** (local PDF processing)
- **qrcode** (local QR generation)

## Run Locally

```bash
git clone https://github.com/Laxman1567/Toolskit.git
cd Toolskit
npm install
npm run dev
```

Build and type-check:

```bash
npm run lint
npm run build
```

## Deploy with GitHub Pages

This repository includes **`.github/workflows/deploy.yml`**, which builds and publishes ToolsKit automatically on every push to `main` or `master` using the `/Toolskit/` base path configured in `vite.config.ts`.

To enable it once:
1. Open **Settings → Pages → Build and deployment → Source**.
2. Select **GitHub Actions**.
3. Push changes or trigger **Deploy ToolsKit to GitHub Pages** from the **Actions** tab.
