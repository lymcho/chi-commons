# CHI Commons — A small world of questions

A playable prototype for the [CHI Digital Experience Competition](https://chidigitalexperience.org/enter/).

Wander a small hand-drawn neighbourhood of CHI research. Swipe or scroll to walk through the commons, tap a doorway to enter a room, and keep what stays with you in a journal.

**Live demo:** https://lymcho.github.io/chi-commons/
**Walkthrough video:** [demo/output-v2/chi-commons-30s-landscape-v2.mp4](demo/output-v2/chi-commons-30s-landscape-v2.mp4) (30 seconds)
**App icon:** [icon.png](icon.png) (512×512)

## Open

Unzip / clone this repository, then double-click `Open CHI Commons.command`, or serve the folder locally (for example `python3 tools/serve_app.py`) and open http://127.0.0.1:8765/. No additional packages, accounts, or API keys are needed. The journal saves papers on your device.

## Explore

Swipe upward or scroll to walk through the commons. Tap a doorway and the explorer will approach and enter. Inside a room, tap the research shelf, loose papers, video terminal, or guide. The back control returns to the commons. Places offers a direct, keyboard-accessible route to all three rooms. Quiet reduces movement. Arrow keys also move the explorer; Escape closes panels or returns from a room.

## What is working

Three interactive rooms: **AI & us**, **Access for all**, and **A place to play**. Actual tap-to-approach movement, obstacle avoidance, room transitions, 18 real CHI 2026 contributions, paper abstracts, searchable research shelves, publication links, available presentation-video links, branching curated guide conversations, and a saved journal.

## Scope

This is a local-first playable prototype, not a finished app. Rooms, places and guides are fictional; the programme contributions are real. The guides use authored conversations, not a live language model. The collection is curated, not the full programme. There is no attendee directory or backend account service. Video links open at their original providers; availability is controlled by those providers.

## Source

- `index.html` and `app/` — the playable app
- `demo/` — the earlier video explorations, including both 30-second demo videos and their editable sources
- `mockups/` — the design concepts
- `evidence/` — review screenshots and verification results
- `tests/` — browser checks (`tests/check_app.py` exercises mobile, desktop and compact-phone journeys with Playwright; `check_scroll.py` and `check_pace.py` cover Lenis scrolling and the walking speed cap)

World scrolling uses locally bundled Lenis for a smooth glide. Tapping a place or opening a panel cancels the glide; Quiet removes it.

## Licence

Code in this repository is released under the MIT Licence — see [LICENSE](LICENSE).

Programme data © ACM CHI 2027, licensed under CC BY-NC-SA 4.0. Source: https://chidigitalexperience.org/data/chi2026/latest.json — see [CREDITS.txt](CREDITS.txt) for full artwork and programme-data attribution. Original artwork from the author's Country Bumpkin' project is reused here; reuse outside this project requires the owner's permission.
