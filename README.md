# Our Little Love Story

A responsive anniversary storybook made with Next.js, TypeScript, Tailwind CSS, Framer Motion, and Lucide icons. The full-bleed hero uses the supplied meadow painting, with original illustrated scenes for the timeline and scrapbook gallery.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run `npm run typecheck` to check TypeScript and `npm run build` to create a production build.

## Make it yours

Edit [`config/anniversary.ts`](./config/anniversary.ts) to change the couple names, relationship start date, anniversary date, letter, surprise message, timeline, gallery, hero image, and music details. Dates use ISO format. Replace `public/illustrations/hero-couple.png` with your own artwork or photograph. Add photographs to `public/` and set their paths and pixel dimensions in the gallery and milestone configuration so each frame preserves the complete image without cropping.

The caption-free photo gallery currently uses all 35 images in `public/WhatsApp Unknown 2026-12-19 at 2.17.07 PM/`; it shuffles their order on each visit. Update `galleryNames` and `galleryDimensions` in the anniversary config to customize that set. The Reels section shuffles all 18 supplied WhatsApp videos, loads each only when played, and uses local preview posters; edit the `reelSources` list in the same config to change clips.

The music player is configured for “Khat” by Navjot Ahuja using the supplied MP3 in `public/`. To use another track, place an audio file you own or are licensed to use in `public/`, then update `backgroundMusic`, `musicTitle`, and `musicArtist`. Playback is attempted when the page loads; browsers that block autoplay show the play control for manual start.

## Wishes and storage

Wishes are validated and saved by `POST /api/wishes` as JSON lines in `data/wishes.jsonl`; `GET /api/wishes` reads them back. The `data/` directory is git-ignored because it contains personal anniversary messages. The file-backed store persists across restarts when the app runs on a server with a durable writable disk. For serverless hosting or multiple app instances, replace the file store in `app/api/wishes/route.ts` with a managed database or durable volume.

After saving a wish, the API sends its message to `sarfrazchowdri07@gmail.com` through Resend. To enable delivery, copy `.env.example` to `.env.local`, add a Resend API key, and set `WISH_EMAIL_FROM` to a sender address verified with Resend. `WISH_EMAIL_TO` can override the recipient. Keep `.env.local` private; if email is not configured or delivery fails, the wish is still saved and the page displays a notice.

The site includes a full-screen relationship-duration and cake celebration with a candle countdown, interactive blow-out, and first-slice moment; a chronological timeline; shuffled scrapbook photo viewer; swipeable video reels with play, mute, and volume controls; opening love letter; mobile navigation; reduced-motion support; and a hidden message.
