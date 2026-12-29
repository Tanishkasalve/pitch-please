# Pitch Please architecture

## Request flow

```mermaid
flowchart LR
  B[Browser] -->|Pitch, answer, audio or action| R[Next.js /api/game]
  R --> G[Game engine]
  R --> D[(SQLite or Turso)]
  G --> S[Sarvam SDK]
  R --> S
  S --> C[105B questions and scoring]
  S --> A[Saaras transcription]
  S --> T[Bulbul speech]
  S --> M[Mayura translation]
  G --> L[Local panel fallback]
```

The App Router serves the initial player state from `app/page.tsx`. The client in `app/show.tsx` manages the account, language, dashboard and navigation. `app/stage.tsx` renders the current challenge and exchanges. `app/results.tsx` reveals each offer. The browser uses `app/voice.tsx` to record, review and play voice clips.

## One round

1. **Start.** The server chooses a startup card and investor order. `lib/game.ts` advances the player through brief, preparation, pitch, questions, surprise events and showdown. Battle adds a handoff. Speed and Survival use server deadlines.
2. **Record.** The browser sends a multipart file with language, game ID and revision. The route checks the signed-in player, turn and upload size. Saaras v4 returns editable text. The player decides when to submit it.
3. **Respond.** `lib/sarvam.ts` sends the current idea, transcript, events and investor voice instructions to Sarvam 105B. The game keeps the first valid question. Bulbul v4 Flash gives each investor their own voice. Mayura v1 translates English questions to Hindi or Roman Hinglish. Hindi and Hinglish script changes use 105B.
4. **Score.** The model returns six bounded scores and six named decisions. `lib/judging.ts` computes the score out of 100, funding, ownership and valuation. The model supplies feedback. The server calculates rewards.
5. **Recover.** Invalid or late chat responses trigger local dialogue or scoring for the affected step. Text entry remains available when speech fails. A later step can use live AI again.

## Storage and privacy

`lib/db.ts` uses a local SQLite file or a hosted Turso libSQL database. It creates players, logins and rate-limit tables on first use. Passwords use salted scrypt hashes. Session tokens are hashed in storage and the browser uses an HTTP-only cookie. Revision checks prevent two requests from advancing the same turn.

The SDK runs on the server. The browser receives a live-mode flag, never the configured key. Player dialogue is stored in the latest game snapshot. Raw recordings are only used for transcription. The game sends the relevant pitch and answers to Sarvam in live mode.

Use [the setup guide](README.md), [the demo](DEMO.md), [the audit](PitchPlease-Audit.md) and [the test report](TESTING.md) for more detail.
