# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS


## Audio System Tested

Phase 11 uses one classroom audio manager; no external audio, microphone, recording or service is used.

- All 184 automated tests passed; audio tests cover no audio before a gesture, blocked-context recovery, English voice loading and `voiceschanged`, saved voice fallback, and ten rapid Play clicks producing one active utterance.
- Tested cancellation across task/screen owners, late callbacks, chunked long scripts, speech errors/watchdog recovery, master mute, narration ducking, one music scheduler across four scenes, throttled effects and visibility suspension with gesture-only return.
- Saved audio settings and older-backup defaults are tested independently of scores, HP, rewards, drafts, reflection history and profile records.
- Live headless Chromium checks at 1280×720 and 1920×1080 covered Audio Settings, voice/rate/volume reload, rapid listening Replay, mute, local teacher-script tab/Print dispatch, full Core A2 Listening Lake completion with no usable voices (10/10, three stars), and boss narration with one shared music context.
- Additional live checks covered Teacher Settings → Audio Settings, leaving a script mid-play, changing tasks while speech is active, page-hidden silence, and predictable manual resume without altering boss HP.
- Native headless Chromium exposes Web Speech and Web Audio here but reports **zero English voices**; its fallback text and usable answer controls were verified. US/GB/AU picker and speech callback checks used controlled browser voice stubs, not claimed installed voices.
- Audible pronunciation, music comfort, isolated sound modelling and physical printer output require a classroom-device check. Browser TTS whole-word models are not guaranteed isolated-phoneme models. Safari, Firefox and device-specific voices were not tested.

## Chapter 1 Content & QA Report

Phase 12 report: [Chapter 1 Content & QA Report](./CHAPTER_1_QA.md). Teacher Mode → Content Audit → Run Content Audit shows local task totals and specific Pass, Warning, and Fail findings without changing any student record.

## Chapter 1 Release Notes

Phase 13: [Chapter 1 Release Notes and final test matrix](./CHAPTER_1_RELEASE_NOTES.md), including release status, classroom limitations, backup guidance and the five-step teacher quick start.

Open **Teacher Mode → Teacher Guide**, or **Help → Teacher Guide** and enter the teacher PIN. **Print Teacher Guide** generates a local printable tab; blocked tabs use a guide-only print fallback. No student records are included. Test projector sound, installed voices and physical printing on the classroom device before teaching.
