# Pitch Please!

Your idea. Their money. One crazy pitch.

Pitch Please is a comedy game about selling an absurd startup idea to six investors. Pitch mood-sensing socks to office workers, explain how much a pair costs, then scramble when deliveries stop. The panel interrupts, asks follow-up questions and makes fictional offers.

## Who it's for

Pitch Please is for students, first-time founders and friends who want to practise thinking on their feet. A solo player can rehearse an idea, and two friends can compete on one device.

## The problem and our solution

Practising a pitch alone rarely prepares you for a tough follow-up. A scripted quiz also misses what you actually said. Pitch Please gives you a low-pressure way to improvise, defend a price and adapt when the plan changes. You can speak or type in English, Hindi or Hinglish and switch languages during a round.

## Main features

- A panel of six investors, from a profit-minded tycoon to a grandmother who asks whether anyone would buy the product.
- Voice or text pitches, editable transcripts, spoken follow-ups and optional translation when you switch languages.
- Four modes, a timed challenge, shared-device competition and surprise events.
- Six investment decisions, animated funding reveals, a score breakdown, practical feedback and saved progress.

## Architecture and stack

Next.js 16 App Router, React 19, TypeScript, Framer Motion, Lucide, Zod and the Sarvam AI Node SDK. The Node.js API uses libSQL for local SQLite files or a hosted Turso database. Playwright and Node assertions cover the browser and game engine.

The browser submits each turn to the Next.js API. The API checks the player and revision, runs the game engine and calls Sarvam on the server. A validated evaluation drives the funding calculation. [Architecture and request flow](ARCHITECTURE.md)

## Demo and screenshots

[Watch the 81-second gameplay demo](docs/PitchPlease-Demo.mp4) · [Demo script](DEMO.md) · [Test report](TESTING.md) · [Project audit](PitchPlease-Audit.md)

The recording shows a Dog Translator pitch, a rival selling at half price and a ₹3,00,000 counteroffer. The founder voice is synthetic. The game used local dialogue for some questions, Bulbul for spoken responses and live 105B for the final score.

**[Play Pitch Please online](https://pitch-please-pi.vercel.app/)** · [Run locally](#start-on-windows-11)

![Pitch Please landing page](docs/home.png)

[Voice pitch and transcript](docs/pitch.png) · [Hinglish surprise event](docs/twist.png) · [Final funding and investor decisions](docs/funding.png)

## Quick start

Follow the [80-second demo script](DEMO.md). For a quick try, sign in, choose **Solo Founder**, select **Pitch now** and describe the buyer, price and cost. Answer the panel, handle the twist and select **Reveal all**. The game includes 24 startup cards and 10 surprise events.

## Start on Windows 11

1. Install [Node.js 24 LTS](https://nodejs.org/en/download) for Windows. The installer includes npm. Restart VS Code after installation.
2. Open the **PitchPlease** folder containing `package.json`. If you downloaded the ZIP, extract it first.
3. Open **Terminal → New Terminal** in VS Code. Enter these commands separately in PowerShell.

```powershell
node -v
npm.cmd -v
npm.cmd ci
npm.cmd run dev
```

Use Node.js 24 LTS or Node.js 26. Run `npm.cmd ci` once on a new copy. It installs the dependencies from the lockfile. The development server prints a Local URL, normally [http://127.0.0.1:3000](http://127.0.0.1:3000). Open that URL and click **Start Playing**. Keep the terminal open. Press Ctrl+C to stop the server.

If Windows cannot find npm, use the official Node installer and reopen the terminal. The server creates a local SQLite file at .data/pitch.sqlite on first use. The database driver is included in the dependencies.

## How to play

Create a username and password, pick an avatar, and start a round. Log in with the same details to resume. The account stores the most recent game, aggregate statistics, coins and badges. Starting a new game replaces the previous game snapshot. Your browser remembers your preferred language and mute setting. A language change updates the interface, challenge and event cards. The next investor response uses your new language. Sent dialogue keeps its original wording.

- **Solo Founder** gives you 25 seconds to prepare, then three questions and a surprise challenge. You can start early. Try describing the customer, price, cost, reason to buy and a backup plan.
- **Battle of Founders** is a two-person pass-and-play game. Both use the same idea, first investor and surprise. The second player takes over after the handoff. Higher score wins, then funding breaks a tie. Only the signed-in host receives coins and profile progress.
- **60-Second Pitch** gives you ten seconds to prepare and a minute to submit. Submit before the clock reaches zero. A timeout closes the pitch without an investment.
- **Survival Round** gives you progressively less time and raises the required score for each twist. Give a specific action, a reason and an example. Failure or timeout ends the run.

Funding is fictional. The game totals the six offers and treats them as accepted. Investment offers take 4%, higher ownership requests take 8%, and counteroffers take 6%. The displayed business value is the total raised divided by the combined ownership fraction. A zero-funding round displays zero valuation.

The score is out of 100. Creativity and business logic each contribute 20 points. Customer insight, answers, handling surprises and persuasion each contribute 15. The local panel uses evidence such as prices, costs, customer details, examples and concrete actions. Live judging uses the transcript and the same scoring caps. The server validates the report and calculates funding, coins and badges. Survival uses a local rule for each pass/fail decision in both modes.

## Enable Sarvam AI and voice

1. Get an API key from [Sarvam's developer dashboard](https://dashboard.sarvam.ai/).
2. In the project directory, copy the example settings if .env.local is missing. If the file already exists, skip this command.

```powershell
Copy-Item .env.example .env.local
```

3. Open .env.local in VS Code. Add your actual key after `SARVAM_API_KEY=`. Keep that file private. Restart the server. Settings now shows **Sarvam live**.
4. In a pitch, select **Speak**, grant microphone access, then stop recording. Review the transcript and correct it before submitting. Recording stops automatically after 29 seconds. The upload limit is 4 MB. A failure leaves text entry available. Click the speaker to replay a response, or mute all audio from the header.

No key is needed for local gameplay. The microphone requires localhost or HTTPS. The game sends audio to Sarvam for transcription, then discards the audio. The active game stores dialogue and typed answers. When live AI is enabled, the game sends the relevant conversation to Sarvam. Use fictional pitches.

| Service | Model | Use |
| --- | --- | --- |
| [Chat](https://docs.sarvam.ai/api-reference/chat/chat-completions-v2.md) | sarvam-105b | POST /v2/chat/completions. Investor follow-ups, six decisions, feedback and numerical scores. |
| [Speech recognition](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe.md) | saaras:v4 | POST /speech-to-text. English and Hindi transcription, Roman transliteration for Hinglish. |
| [Voice output](https://docs.sarvam.ai/api-reference/text-to-speech/convert.md) | bulbul:v4-flash | POST /text-to-speech. Investor voices, event and funding announcements. |
| [Translation](https://docs.sarvam.ai/api/api-guides-tutorials/models/mayura) | mayura:v1 | POST /translate. Translate questions between English and Hindi or Roman Hinglish. Hindi to Hinglish and the reverse use 105B for script conversion. |

The official `sarvamai` SDK sends the server key in `api-subscription-key`. Questions, speech and translation have a 14-second timeout. Final evaluation has a 30-second timeout. A failed question or invalid evaluation uses the local panel for that step and shows a status. The next step can use live AI again. The browser can keep playing by typing if audio fails.

## Tests

```powershell
npm.cmd run check
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd test
```

Tests use a temporary SQLite database and inspect actual SDK requests with an isolated error transport. They require no credentials. You can use installed Chrome by setting `$env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"` before testing. To check live speech and dialogue, run a separate live game with your key.

## Deploy to Vercel

Vercel functions need a shared database for accounts, game state and rankings. The game creates its three tables on first use. Choose a new Turso database for the public game. Existing local scores stay in the local file.

1. Publish this folder to GitHub, including the lockfile and .env.example. Keep .env.local, .data and generated files private.
2. Create a [Turso Cloud libSQL database](https://docs.turso.tech/quickstart) and a [database token](https://docs.turso.tech/cli/db/tokens/create) with read and write access. Copy the database URL beginning with libsql:// and ending in .turso.io.
3. In [Vercel](https://vercel.com/new), import the repository. Choose Next.js, set the root to the directory containing package.json and use Node.js 24.x. Use npm ci for installation and npm run build for the build. Leave the output directory at its default.
4. Add these [environment variables](https://vercel.com/docs/environment-variables) to Production before deploying. Use the dashboard to enter private values.

| Variable | Value |
| --- | --- |
| TURSO_DATABASE_URL | Database URL from Turso |
| TURSO_AUTH_TOKEN | Read/write database token |
| SARVAM_API_KEY | Server-side Sarvam key for live features |
| PITCH_SECURE_COOKIE | true, enforced automatically on Vercel |

5. Deploy. Open the HTTPS URL in a private browser window, register, test Speak, finish a pitch and sign in again to check the saved result. Redeploy after changing the environment settings.

On a single Node.js host with persistent storage, use npm ci followed by npm run build. Set PITCH_DATA_DIR to the mounted directory and PITCH_SECURE_COOKIE to true for HTTPS. Start the server with node node_modules/next/dist/bin/next start --hostname 0.0.0.0. Next.js reads the host's PORT. The two Turso variables are optional on that host.

## Future improvements

Add a replay timeline that highlights the answer behind each offer, more regional languages, and a private room for friends playing on separate phones.

## Project map

- `app/page.tsx`, `layout.tsx`, `show.tsx` handle the entry page, account screens, dashboard and navigation.
- `app/stage.tsx`, `results.tsx`, `voice.tsx`, `sound.ts`, `shared.tsx` render the game, animated reveals and audio controls.
- `app/style.css` contains responsive styles. `public/` contains the studio and six investor portraits.
- `app/api/game/route.ts` validates account, gameplay and voice requests.
- `lib/db.ts` handles SQLite and Turso, scrypt password hashes, session cookies, rate limits and revision-checked saves.
- `lib/game.ts`, `types.ts`, `judging.ts` handle turns, deadlines, scoring, investments and progression.
- `lib/challenges.ts`, `panel.ts`, `dialogue.ts`, `words.ts` hold the content and translations.
- `lib/sarvam.ts` contains the server-side SDK integration.
- `tests/game.spec.ts`, `tests/engine.cjs`, `playwright.config.ts` cover game flows and service failures.
- `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `.env.example` define the dependencies and configuration.
- [Artwork prompt](ARTWORK.md).

## Credits

Built by Tanishka Salve for the Sarvam Year-End Hackathon 2026, Open Initiative. Thanks to Sarvam AI for the speech, translation and chat services. The interface uses Archivo Black, DM Sans, Lucide and Framer Motion.
