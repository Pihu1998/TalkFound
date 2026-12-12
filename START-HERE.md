# EchoTrio — source code

## Run locally

Use Node.js 24 LTS (or newer) and npm.

```sh
cd echotrio
npm ci
npm run dev
```

Open http://localhost:5173.

- `/` — EchoTrio landing page and guided voice demo.
- `/#studio` — jump to the conversation studio.
- `/stay` — complete, three-language sample hotel website.

## Demo behavior

The default conversation is English. Listening is simulated: click the microphone, speak naturally, and the listening animation ends automatically. Click "I'm done" to end it sooner. Mali waits one second, then reads the fixed reply using browser speech synthesis. No microphone permission, recognition service, ElevenLabs account, or API key is required.

Complete the four conversation steps and click "Create my website" to see the sample generation animation, brand summary, and complete hotel website. Website generation and booking enquiries are presentation demos. No real booking enquiry is sent.

## Main files

- `app/page.tsx` — main website and studio layout.
- `components/voice-demo.tsx` — conversation experience.
- `lib/demo-script.mjs` — the exact questions, answers, and sample property.
- `lib/listening-demo.mjs` — simulated listening and one-second reply delay.
- `lib/browser-speech.mjs` — browser text-to-speech.
- `app/stay/page.tsx` — complete sample hotel site.
- `app/globals.css` — all site styles.

`lib/voice-service.mjs` is earlier, unused ElevenLabs integration reference code. It is not connected to the current demo.

## Checks and build

```sh
npm test
npx tsc --noEmit
npm run build
```

The project uses React with Vinext/Vite and includes its Sites/Cloudflare build support. Internet access is used for fonts and Unsplash sample photography. Dependencies, build output, Git history, local runtime state, and API keys are excluded from this ZIP.
