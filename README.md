# CHI Commons — A community you can find your way into

An entry for the [CHI Digital Experience Competition](https://chidigitalexperience.org/enter/) (CHI 2027).

**Turn a question into a research discovery, a conversation, and a reason to return.**

**Live demo:** https://lymcho.github.io/chi-commons/
**Walkthrough video:** [demo/output-v2/chi-commons-30s-landscape-v2.mp4](demo/output-v2/chi-commons-30s-landscape-v2.mp4) (30 seconds)
**Concept companion:** [exports/CHI-Commons-Concept-Companion.html](exports/CHI-Commons-Concept-Companion.html) — open in a browser, works offline
**App icon:** [icon.png](icon.png) (512×512)

## The concept

CHI Commons imagines the conference as a small, inhabitable world. Someone can arrive with an unfinished thought, find a place where it belongs, encounter another perspective, and carry something of their own out of the experience.

The deeper idea is **hospitality for curiosity**: helping people enter a research community through what they wonder about.

The problem it answers: a CHI programme is thousands of papers, and finding something to care about usually means searching, filtering, and skimming abstracts — lonely, flat work for a conference that is really about people meeting ideas. A question is a human-scale entrance. Someone may care about a problem without knowing its research vocabulary — "Who gets to take part?" can lead into accessibility, AI, collaboration, and games. Starting with a question gives a newcomer an intelligible way in, while leaving room for an experienced researcher to pursue a more specific thread.

The experience follows five movements:

1. **Arrive** — bring a question, a personal reason to enter.
2. **Discover** — follow a thread, a connection you can explain.
3. **Participate** — meet a perspective; a shared question opens a conversation.
4. **Reflect** — notice what changed; make the discovery your own.
5. **Return** — keep the thread alive; come back with a richer question.

The form carries the meaning: rooms give an idea a place in memory, and moving between rooms makes an intellectual transition perceptible — the same question looks different in AI, Access, and Play. A small explorer figure marks a point of attention; an ordinary thumb gesture advances through the world and a tap chooses an encounter. The loose ink lines and open grey space suggest a place still being made — a useful stance for a research community, where questions are unfinished and a visitor can add something. The meaningful outcome is a richer question: a paper introduces a distinction, another person challenges an assumption, and a private note records what shifted.

## What this repo is for

This repository is the competition submission: the working prototype, plus the concept companion that shows where the idea goes next. It must stay public and accessible until at least the end of January 2027.

**The working prototype** (`index.html`, `app/`) is a local-first, playable app. Wander a hand-drawn neighbourhood: scroll or swipe up to walk, tap a doorway and the explorer approaches and enters. Three rooms — **AI & us**, **Access for all**, and **A place to play** — hold 18 real CHI 2026 contributions, with abstracts, searchable research shelves, publication links, available presentation-video links, branching curated guide conversations, and a journal that saves papers on your device. No account, no login, no personal data collected. The guides are authored conversations, not a live language model; rooms, places and guides are fictional editorial devices, and the collection is curated, not the full programme.

**The concept companion** (`exports/`, `concepts/`) explains the concept, form factor, eight proposed extensions, a development sequence, and pilot questions. The eight screens are visual studies, not implemented features:

1. Question Compass — enter through what matters to you
2. Explained Detour — make the connection between rooms visible
3. Common Table — give participation a gentle entrance
4. Question Card — carry the question into a session
5. Reflection — keep the change in your thinking
6. Personal Map — let the experience leave a trace
7. Across Years — follow a question through the archive
8. Another Way In — a different entrance for a different visitor

See `concepts/screens/` for the eight screens individually and `concepts/boards/` for the two presentation boards.

## Open it

Open `START-HERE.txt` first. To run the prototype, double-click `Open CHI Commons.command`, or serve this folder locally (for example `python3 tools/serve_app.py`) and open http://127.0.0.1:8765/. No additional packages, accounts, or API keys are needed.

Inside: tap a doorway to walk in; tap the research shelf, loose papers, video terminal, or guide. The back control returns to the commons. Places offers a direct, keyboard-accessible route to all three rooms. Quiet reduces movement. Arrow keys also move the explorer; Escape closes panels or returns from a room.

## What's in here

- `index.html`, `app/` — the playable app (world scrolling uses locally bundled Lenis)
- `demo/` — the earlier video explorations, including both 30-second demo videos and their editable sources
- `mockups/` — the earlier visual studies
- `concepts/` — the eight proposed screens, two presentation boards, and supporting files
- `exports/` — the self-contained concept companion and package check
- `evidence/` — review screenshots and verification results
- `tests/` — browser checks (`tests/check_app.py` exercises mobile, desktop and compact-phone journeys with Playwright; `check_scroll.py` and `check_pace.py` cover Lenis scrolling and the walking speed cap)
- `tools/` — the local server and the concept-companion export tool

## Licence and credits

Code in this repository is released under the MIT Licence — see [LICENSE](LICENSE).

Programme data © ACM CHI 2027, licensed under CC BY-NC-SA 4.0. Source: https://chidigitalexperience.org/data/chi2026/latest.json — see [CREDITS.txt](CREDITS.txt) for full artwork and programme-data attribution. Original artwork from the author's Country Bumpkin' project is reused here; reuse outside this project requires the owner's permission. Social contributions and personal notes in the concept screens are illustrative; the supplied people records are programme contributors, not an attendee directory.
