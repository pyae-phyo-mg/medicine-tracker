# StyleRemake

Upload a photo, pick a style, and get back a vertical **4:5 diptych**: the top panel is your original photo (unchanged), the bottom panel is the same scene redrawn in the chosen style, with a thin white divider between them.

Built with Next.js (App Router) + TypeScript + Tailwind CSS. Images come from OpenAI's image edit API, and the diptych is assembled on the server with `sharp`, so the top panel is always the **real** uploaded photo.

## Setup

1. Install Node.js 20 or newer.
2. Install dependencies:
   ```bash
   cd stylerapp
   npm install
   ```
3. Create `.env.local` from the example and add your key:
   ```bash
   cp .env.example .env.local
   # then edit .env.local and set OPENAI_API_KEY=sk-...
   ```
   | Variable | Required | Purpose |
   |---|---|---|
   | `OPENAI_API_KEY` | yes | OpenAI key for the image edit API (server-side only) |
   | `OPENAI_IMAGE_MODEL` | no | Image model, default `gpt-image-1` |
   | `MOCK_IMAGE_API` | no | Set to `1` to skip the API and get a tinted copy (free local testing) |
4. Run it:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000.

To try the UI without spending API credits, run `MOCK_IMAGE_API=1 npm run dev`.

## How it works

- `app/page.tsx` + `app/StyleRemake.tsx`: one page with upload (drag & drop or picker, JPG/PNG, 10 MB max), the style grid, a loading state with progress text, the result, and an error message with Retry.
- `app/api/generate/route.ts`: checks the upload, crops the photo to the panel shape, sends it to OpenAI with the style prompt, builds the 1080×1350 diptych, saves it, and returns `{ imageUrl, caption, styleName }`.
- `lib/styles.ts`: the style library (`id`, `name`, `description`, `prompt`). Prompts stay on the server. Every prompt ends with the True-Eyes rule.
- `lib/diptych.ts`: crops, resizes and composites with `sharp`.
- `lib/caption.ts`: v1 uses a simple template caption. The Claude-generated caption comes in a later step.
- Results are saved to `public/results/` with random filenames and served through `/api/results/<file>`, because `next start` doesn't serve files added to `public/` after the build.

## Notes

- Saving results to local disk works for local and single-server hosting. Serverless hosts such as Vercel have a temporary filesystem and a ~4.5 MB request limit, so deploying there needs blob storage and client-side photo resizing.
