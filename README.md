# ImageConvert — Free Image to WebP / AVIF Converter

A production-ready image optimization web app (think TinyPNG / Squoosh / iLoveIMG)
built with **Next.js 16**, **TypeScript**, **TailwindCSS v4**, and **Sharp**.

Upload images, convert them to **WebP**, **AVIF**, **JPEG**, or **PNG**, resize,
tune compression, then download single files or everything as a ZIP — all
processed privately on your own server.

## Features

- 🖼️ **Drag & drop upload** — JPG, PNG, WebP, AVIF, GIF, HEIC (single or batch)
- ⚡ **WebP & AVIF conversion** powered by Sharp with per-format tuning
- 🎚️ **Quality slider** (1–100) and **lossy / lossless** modes
- 📐 **Resize** by width or height with popular presets (3840 → 800) and preserved aspect ratio
- 📊 **Result stats** — original size, converted size, and “Saved %” badges
- 📦 **Batch processing** — up to 500 images, processed sequentially to avoid memory spikes
- 🗜️ **ZIP download** of all converted images
- 🌓 **Dark mode** with persisted preference and no flash on load
- 🔍 **SEO-ready** — metadata, Open Graph, Twitter cards, JSON-LD, `sitemap.xml`, `robots.txt`
- 🔒 **Security** — MIME + magic-byte validation, 50MB/file limit, filename sanitization, rate limiting
- 🧹 **Auto-cleanup** — temp files are deleted after 24 hours
- 📈 **Analytics hooks** — Google Analytics, Microsoft Clarity, Search Console (env-driven)

## Tech Stack

| Layer      | Choice                                          |
| ---------- | ----------------------------------------------- |
| Framework  | Next.js 16 (App Router, Turbopack)              |
| Language   | TypeScript (strict)                             |
| Styling    | TailwindCSS v4, custom UI components            |
| Icons      | lucide-react                                    |
| Upload     | react-dropzone                                  |
| Processing | sharp                                           |
| ZIP        | archiver                                        |

## Getting Started

Requires **Node.js 20.9+**.

```bash
npm install
cp .env.example .env.local   # optional: set site URL + analytics
npm run dev                  # http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

## Project Structure

```
app/
  api/
    convert/route.ts        # POST: validate + convert one image (Sharp)
    download/[id]/route.ts  # GET: stream a converted file
    zip/route.ts            # POST: stream a ZIP of converted files
  layout.tsx                # root layout, metadata, theme, analytics
  page.tsx                  # landing page composition
  opengraph-image.tsx       # dynamic OG image
  sitemap.ts / robots.ts    # SEO file conventions
  globals.css               # Tailwind v4 theme + dark mode tokens
components/
  converter/                # dropzone, settings, file cards, results, orchestrator
  landing/                  # header, hero, benefits, how-it-works, FAQ, footer
  theme/                    # no-flash theme script + toggle
  ui/                       # button, card, badge, slider, switch, select, etc.
  analytics.tsx             # GA / Clarity injection
lib/
  image-processor.ts        # Sharp pipeline (convert / resize / compress)
  storage.ts                # temp file storage + 24h cleanup
  validation.ts             # MIME + magic-byte checks
  rate-limit.ts             # in-memory sliding-window limiter
  convert-client.ts         # browser upload (XHR progress), ZIP download
  constants.ts / utils.ts / site.ts / faq.ts
types/index.ts              # shared TypeScript types
```

## API

### `POST /api/convert`

Multipart form: `file`, `format` (`webp|avif|jpeg|png`), `quality` (1–100),
`mode` (`lossy|lossless`), `resizeMode` (`none|width|height`), `resizeValue`.

Returns JSON with `id`, sizes, `savedPercent`, dimensions, and a `downloadUrl`.

### `GET /api/download/[id]?name=<filename>`

Streams the converted file with a `Content-Disposition` attachment header.

### `POST /api/zip`

JSON body `{ files: [{ id, name }] }` → streams a `converted-images.zip`.

## Configuration

All configuration is via environment variables — see [`.env.example`](./.env.example):

| Variable                       | Purpose                                   |
| ------------------------------ | ----------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`         | Canonical base URL for SEO/sitemap/OG     |
| `NEXT_PUBLIC_GA_ID`            | Google Analytics 4 measurement ID         |
| `NEXT_PUBLIC_CLARITY_ID`       | Microsoft Clarity project ID              |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Google Search Console verification token  |

Limits (per file size, batch count, TTL) live in [`lib/constants.ts`](./lib/constants.ts).

## Docker

```bash
docker compose up --build      # http://localhost:3000
```

The image uses Next.js standalone output on `node:22-bookworm-slim` (chosen so
`sharp`/libvips work out of the box) and runs as a non-root user. Temp files are
written to a `tmpfs` mount.

## Deployment

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for a step-by-step VPS deployment guide
(Docker + Nginx reverse proxy + TLS).

## License

MIT
