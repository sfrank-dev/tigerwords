# Tiger Words (tigerger)

A touch-first Alexa custom skill for **Echo Show** that teaches a two-year-old first words in
**Turkish** and **German**: big pictures, big buttons, short spoken words, a tap-the-picture
game, and a sound guessing game. Built with **Node.js + ASK SDK v2 + APL**, laid out for an
**Alexa-hosted skill**. Voice-only devices (Echo Dot etc.) get a basic spoken mode automatically.

## How it plays

1. **Launch** → two huge buttons: 🇹🇷 Türkçe / 🇩🇪 Deutsch (tap or say it).
2. **Exercise menu** → six large cards: Animals, Colors, At home, Nature, Vehicles, Sound game.
3. **Category card** → **Learn mode**: one big image + the word, spoken twice slowly.
   Controls: 🔁 repeat, ➡️ next, 🏠 home. After the last card it flows straight into…
4. **Tap quiz**: "Where is *kedi*? Tap *kedi*!" with 3 big picture choices. Short praise or a
   gentle correction, then the next round, then back to the menu with a "Hooray!".
5. **Sound game** 🔊: plays a short clip (dog bark, car horn, …), shows 3 pictures, child taps
   the match. Until you add real MP3s, Alexa imitates the sound with TTS ("Woof! Woof!") so the
   game works out of the box.

On Echo Show, after Alexa finishes speaking the microphone closes but the screen stays
touchable (the session idles) — the right pace for a toddler. Voice commands still work with
the wake word ("Alexa, next"). On voice-only devices the mic reopens after every prompt instead.

## Project structure

```
tigerger/
├── README.md
├── skill-package/
│   ├── skill.json                          # manifest (APL interface, kid-skill flags)
│   └── interactionModels/custom/
│       ├── en-US.json                      # invocation: "tiger words"
│       └── de-DE.json                      # invocation: "tiger wörter"
└── lambda/
    ├── package.json
    ├── index.js                            # skill builder + handler registration
    ├── handlers/
    │   ├── launchHandler.js                # LaunchRequest → language screen
    │   ├── languageHandlers.js             # SetLanguageIntent
    │   ├── exerciseHandlers.js             # SelectExercise / Next / Repeat / QuizAnswer
    │   ├── aplUserEventHandler.js          # all touch events (SendEvent dispatcher)
    │   └── commonHandlers.js               # Help, Stop, Fallback, SessionEnded, errors
    ├── utils/
    │   ├── responses.js                    # the flow: screens, rounds, scoring, state
    │   ├── aplUtils.js                     # APL support detection + RenderDocument
    │   ├── speechUtils.js                  # word SSML, praise, prompts, sound clips
    │   ├── exerciseUtils.js                # vocab lookups, shuffling, choice building
    │   └── slotUtils.js                    # entity-resolution helper
    ├── data/
    │   ├── vocabulary.json                 # 25 items (5 per category)
    │   └── exercises.json                  # the 6 menu entries
    └── documents/                          # APL documents
        ├── languageSelect.json
        ├── exerciseMenu.json
        ├── learnCard.json
        └── quiz.json                       # shared by tap quiz and sound game
```

### Touch protocol

Every `TouchWrapper` sends `SendEvent` with `[action, value?]`; `aplUserEventHandler.js`
dispatches on the action: `selectLanguage`, `selectExercise`, `learnNext`, `learnRepeat`,
`quizAnswer`, `quizRepeat`, `goHome`.

### Session state

`{ language, exercise, mode (chooseLanguage|menu|learn|quiz|sound), queue, index,
currentTargetId, choiceIds, score, lastSpeech, lastReprompt }`

## Deployment (Alexa-hosted)

1. In the [Alexa developer console](https://developer.amazon.com/alexa/console/ask), **Create
   Skill** → name "Tiger Words", primary locale **English (US)** → type **Custom** →
   host **Alexa-hosted (Node.js)**.
2. Easiest way to get the code in — the hosted Git repo:
   ```bash
   # install ask-cli once: npm i -g ask-cli && ask configure
   ask init --hosted-skill-id <your-skill-id> tiger-words-hosted
   cd tiger-words-hosted
   # copy this project's lambda/ and skill-package/ over the generated ones
   rsync -a --delete /Users/sfrank/Websites/tigerger/lambda/ lambda/
   rsync -a /Users/sfrank/Websites/tigerger/skill-package/ skill-package/
   git add -A && git commit -m "Tiger Words starter" && git push
   ```
   Pushing to `master` deploys both the Lambda and the skill package.
3. **Console-only alternative:** in the **Build** tab open *Interaction Model → JSON Editor*
   and paste `en-US.json`; add German via the language dropdown (*Language settings → Add
   language → Deutsch (DE)*) and paste `de-DE.json`. In the **Code** tab recreate the
   `handlers/`, `utils/`, `data/`, `documents/` files, then **Deploy**.
4. Make sure **Alexa Presentation Language** is enabled under *Build → Interfaces* (the
   manifest in `skill-package/skill.json` already declares it).
5. Test in the **Test** tab (enable "Development"), on your Echo Show, or on any Alexa device
   on the same account: *"Alexa, open tiger words"*.

> **Kid-skill note:** `skill.json` sets `isChildDirected: true`, which is correct for the
> product but only matters for certification. For private development/testing on your own
> devices you can set it to `false` to avoid kid-skill certification requirements.

## Replacing the placeholder assets

### Images

`data/vocabulary.json` uses working `https://placehold.co/...` URLs so every screen renders
immediately. Replace each `imageUrl` with a real photo/illustration:

- Any **public HTTPS** URL works; ~600×600 px is plenty.
- Free hosting options: an S3 bucket, or the Alexa-hosted skill's own **media storage**
  (Code tab → S3 media bucket) — use the bucket's public object URLs.
- Good free sources: [Openclipart](https://openclipart.org) (CC0),
  [Pixabay](https://pixabay.com), [Wikimedia Commons](https://commons.wikimedia.org).

### Sounds (sound game)

`soundUrl` values are placeholders containing `REPLACE-ME` — the code detects this and falls
back to the item's `soundTts` (e.g. "Woof! Woof!") so nothing breaks. To use real clips:

1. Download short (1–3 s) clips, e.g. from [Freesound](https://freesound.org) filtered by
   **CC0 license**, or [BBC Sound Effects](https://sound-effects.bbcrewind.co.uk) (check terms).
2. Convert to Alexa's SSML `<audio>` requirements — **MP3, ≤ 240 s, 48 kbps, sample rate
   16000/22050/24000 Hz, served over valid HTTPS**:
   ```bash
   ffmpeg -y -i dog-bark.wav -ac 2 -codec:a libmp3lame -b:a 48k -ar 24000 dog-bark.mp3
   ```
3. Host them publicly (S3 / hosted-skill media bucket) and put the URLs into `soundUrl`.
   Once a URL no longer contains `REPLACE-ME`, the skill plays the clip instead of the TTS
   imitation (`lambda/utils/speechUtils.js`, `soundClipSsml`).

### Turkish pronunciation

Alexa has no Turkish voice, so Turkish words are read by the device's default voice. German is
spoken through the **Vicki** voice via `<voice>`/`<lang>` SSML for correct pronunciation. To
tune Turkish words, add per-item `ssmlTurkish` overrides in `vocabulary.json` (e.g.
`<phoneme>` or `<prosody>` — see the `cat` entry for an example). For perfect Turkish you can
also pre-render MP3s (e.g. with Amazon Polly's Turkish voice *Filiz*) and play them via
`<audio>` like the game sounds.

## Adding content

Add an object to `data/vocabulary.json` (`id`, `category`, `english`, `turkish`, `german`,
`imageUrl`, optional `ssmlTurkish`/`ssmlGerman`/`soundUrl`/`soundTts`), and add the new word
to the `VocabWord` slot type in **both** interaction models so spoken answers resolve. New
categories additionally need an entry in `data/exercises.json` and the `ExerciseType` slot.

## Testing notes

**Echo Show (priority):**
- Launch → tap 🇹🇷/🇩🇪 → tap a card → tap through learn cards → quiz starts automatically.
- Verify taps always respond even minutes after Alexa stops talking (idle session).
- Check the Home 🏠 button on the learn and quiz screens returns to the menu.
- Echo Show 5 has a small screen — if text clips, reduce the `dp` font sizes in
  `lambda/documents/`.
- The developer-console **Test tab** renders APL and supports clicking TouchWrappers, good for
  a first pass; real-device touch latency and TTS differ, so finish on hardware.

**Voice-only (Echo Dot / simulator with screen off):**
- "Alexa, open tiger words" → "German" → "animals" → words are spoken; "next", "repeat" work.
- Quiz prompts switch to "Can you say *Hund*?" / "What is that?" and answers are matched via
  `QuizAnswerIntent` (child or parent says the word in Turkish, German, or English).
- The session reprompts (mic reopens) instead of idling, since there is no screen to tap.

**Both:** "stop" says a trilingual goodbye and ends; unknown utterances repeat the current
prompt rather than erroring.
