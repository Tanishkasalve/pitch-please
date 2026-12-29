# Pitch Please test report

Windows 11, Node 26.15.1, npm 11.21.3, Next.js 16.5.3 and desktop Chrome. Automated tests run with an isolated local database. Live service checks use fictional pitches and a prerecorded microphone input.

## Passed

| Check | Result |
| --- | --- |
| Dependency install | Installed the libSQL dependency and confirmed the app loads. |
| TypeScript | `npm run check` passed. |
| Production | `npm run build` passed. The home page and /api/game served real browser requests. |
| Automated | `npm test` passed the engine suite and all four Playwright cases. |
| Game modes | Solo, two-player Battle, Speed and Survival completed under local rules. Login, resume, ranking, replay, a 375px viewport and an unauthenticated request were checked. |
| Speech | Chrome recorded English, Hindi and Hinglish samples. Saaras returned editable transcripts. Bulbul produced six distinct WAV recordings. Browser playback advanced in all three languages. |
| Dialogue | 105B produced investor questions based on the pitch. One follow-up asked about deliveries after a delivery ban. |
| Translation | A live English investor question was translated into Hindi in the game. Mayura also returned Roman Hindi in a direct test. |
| Funding | A live production round scored 80/100 and raised ₹3,50,000. Six offers were revealed. An offer played back, and replay opened a fresh round. |
| Failure handling | The engine test simulates a 503 to verify local recovery. A separate check verified that a question with two parts keeps the first and that a statement alone is rejected. |

## Failures and fixes

- Saaras returned HTTP 400 for the codec-qualified WebM upload. Normalizing the MIME type resolved this on retest.
- Mayura rejected same-language Hindi requests with HTTP 400. The app uses 105B for Hindi and Hinglish script conversion.
- Some 105B responses echoed the input or ran out of tokens. The app now validates structured responses and falls back for a single step. Named score and decision fields replaced variable-length arrays.
- One evaluation timed out after 14 seconds. The 30-second scoring window passed a subsequent live round.
- Development playback sometimes repeated the same line. Autoplay now waits until the next animation frame and cancels when the component unmounts.
- A later demo attempt did not receive a transcript. That attempt was excluded from the video. A failed service call can still require another attempt or text input.

## Public deployment

The [Vercel production site](https://pitch-please-pi.vercel.app/) passed a full Solo Founder round in Chrome. A new account recorded a pitch, reviewed the Saaras transcript and submitted an edited pitch for Queue Buddy. Investor audio played. The player switched to Hindi and Hinglish, answered a surprise event and revealed all six decisions. The final screen showed a live Sarvam score of 74/100. The investor panel used local fallback for some questions. A funding comment played, the saved result returned after signing out and back in, and replay opened a new round.

## Test limits

Live speech was tested with prerecorded input, and the phone check used a desktop viewport. Live end-to-end tests focused on Solo Founder. The four browser tests exercise local judging. The simulated error transport is confined to the tests.
