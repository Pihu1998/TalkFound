# EchoTrio (Talk → Found)

**Small stays just talk, and we make them visible and bookable.**

Built at the GrokBot Hackathon, Chiang Mai, 12 Dec 2026.

## The problem

Many small guesthouses and independent stays in Thailand have no website, or rely on messaging apps like Facebook and LINE while losing 15–20% of bookings to OTAs. Owners want direct bookings, but they have little budget, little time, and no technical background.

## What it does

An owner talks through four short steps in **English**, **Thai (ไทย)**, or **Traditional Chinese (繁體中文)**—or edits their details directly—and turns their story into a downloadable website.

1. **Talk (`/` — EchoTrio Studio):** A guided voice demo with **Mali** interviews the owner about their property, rooms, location, pricing, and comforts using simulated listening and browser speech synthesis (no microphone permission or API keys required).
2. **Shape:** Details populate a live **Property Draft** panel with a **Story Completeness** meter (0–100% across 7 core fields) and a manual **Your details** editor persisted in `localStorage`.
3. **Preview & Export:** Owners can preview their site in desktop or mobile view, approve the draft, and download a standalone, single-file HTML website.
4. **Explore a full site (`/stay`):** A complete three-language (`EN` · `繁中` · `ไทย`) sample property website (*The Little Palm*, Koh Samui) with suites, comforts, gallery, FAQs, and a demo direct-booking enquiry form.

## Tech stack

- **Framework:** Next.js / React 19 running on [vinext](https://github.com/cloudflare/vinext) + Vite (with Cloudflare Workers / D1 starter scaffolding)
- **Styling & UI:** Tailwind CSS v4, Lucide icons, custom editorial CSS (`app/globals.css`)
- **Voice & Speech (Demo):** Browser Web Speech Synthesis (`lib/browser-speech.mjs`) and simulated listening (`lib/listening-demo.mjs`) with scripted multilingual prompts (`lib/demo-script.mjs`)
- **Voice Reference (Unused):** `lib/voice-service.mjs` contains an earlier ElevenLabs Conversational AI session helper (`createVoiceSession` + `update_property` tool schema), not connected to the current demo

## Run it locally

Requires Node.js `>=22.13.0` and npm.

```bash
git clone https://github.com/Pihu1998/TalkFound.git
cd TalkFound
npm install
npm run dev
```

Open `http://localhost:5173`:

- `/` — EchoTrio landing page and guided voice studio
- `/#studio` — Jump directly to the conversation studio
- `/stay` — Complete three-language sample hotel website

No `.env` file or API keys are required to run the demo.

### Checks & build

```bash
npm test
npx tsc --noEmit
npm run build
```

## Main files

- `app/page.tsx` — Landing page, EchoTrio Studio, live draft panel, preview modal, and HTML export
- `app/stay/page.tsx` — Complete three-language sample hotel website (*The Little Palm*)
- `components/voice-demo.tsx` — Guided 4-step conversation flow with Mali
- `lib/demo-script.mjs` — Scripted multilingual prompts, replies, and sample property data
- `lib/listening-demo.mjs` — Simulated listening timer and reply delay
- `lib/browser-speech.mjs` — Browser text-to-speech bridge
- `lib/property.mjs` — Property normalization, 7-field completeness score, and standalone HTML exporter
- `lib/voice-service.mjs` — Earlier, disconnected ElevenLabs Conversational AI reference code

## What we built today vs. what's next

**Built at the event:**
- Editorial landing page and EchoTrio Studio (`/`), including desktop/mobile website preview and standalone HTML download
- Guided multilingual voice onboarding demo (`EN` / `ไทย` / `繁中`) with browser speech synthesis
- Live property draft editor with `localStorage` persistence and story completeness tracking
- Complete three-language sample stay site (`/stay`) with FAQs and demo booking enquiry form

**Next:**
- Connect live voice agent (ElevenLabs) and web research (Exa) to replace the scripted demo
- Add structured data (JSON-LD schema) and an automated before/after AI-visibility score
- Persist properties and leads to a backend database (e.g., Cloudflare D1 / Drizzle)
- Channel-manager sync to keep availability accurate across channels

## Hackathon note

The first line of code and all materials were created at the event. Pre-event customer research (owner conversations) informed the problem only.

## Team

- [Name]: [Role]

## License

[MIT](LICENSE)
