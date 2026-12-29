# Pitch Please audit

## Existing game

The original application already had four modes, six investor personalities, 24 startup cards, ten twists, English, Hindi and Hinglish, animations, account profiles, saved progress, rankings and a local judging engine. The audit preserved the original design and mechanics.

## Changes

| File | Finding and resolution |
| --- | --- |
| lib/sarvam.ts | Normalized browser recording types. Added validated 105B output, a separate timeout for final scoring, contextual follow-ups, script conversion and bounded diagnostic logging. |
| lib/game.ts | A failed question now falls back for that turn. The next investor and final score can use live AI. |
| app/voice.tsx | Limited recording to 29 seconds, released microphone tracks, tied uploads to the active revision and prevented duplicate autoplay on development remounts. |
| app/stage.tsx | Used the latest answer and language for timed submission. Kept the original question visible if translation failed. |
| app/api/game/route.ts | Checked the active turn on uploads, awaited persistence and used secure cookies on Vercel. |
| lib/db.ts, app/page.tsx | Preserved local SQLite storage and added a hosted libSQL option for serverless use. |
| next.config.ts, package.json, package-lock.json, .env.example | Added the database client, supported Node 24 and 26, and documented server variables. |
| tests/engine.cjs, tests/game.spec.ts, playwright.config.ts | Added upload, schema, replay and failure-path checks. Isolated automated tests from the live key and the player's saved games. |

## Security and deployment

Only the server reads the Sarvam key. The local configuration was placed beside package.json. The source package includes an empty .env.example. Git ignores private environment files, local data, dependencies and build outputs. An extracted archive was checked against the configured secret and common credential patterns. The pre-audit source had no Git history.

For a hosted game, configure a Turso libSQL database and set the server variables in [the deployment guide](README.md#deploy-to-vercel). Check the deployed home page, speech, a complete round and saved progress across sign-ins. See [the test report](TESTING.md) for results and limits.
