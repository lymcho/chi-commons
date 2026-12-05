CHI COMMONS
A small world of questions

OPEN
Unzip the entire folder, then double-click “Open CHI Commons.command”.
The app opens in your browser. The launcher requires Python 3; no additional
packages, accounts, or API keys are needed to run the app.
A local preview is also available at http://127.0.0.1:8765/ while its server is running.

EXPLORE
Swipe upward or scroll to walk through the commons. Tap a doorway and the
explorer will approach and enter. Inside a room, tap the research shelf,
loose papers, video terminal, or guide. The journal saves papers on this device.

NAVIGATE
The back control returns to the commons. Leave takes you out of the experience;
your journal is kept. Places offers a direct, keyboard-accessible route to
all three rooms. Quiet reduces movement. Arrow keys also move the explorer;
Escape closes panels or returns from a room.
World scrolling uses locally bundled Lenis for a smooth glide. Tapping a place
or opening a panel cancels the glide; Quiet removes it.

WHAT IS WORKING
Three interactive rooms: AI & us, Access for all, and A place to play.
Actual tap-to-approach movement, obstacle avoidance, room transitions,
18 real CHI 2026 contributions, paper abstracts, searchable research shelves,
publication links, available presentation-video links, branching curated
guide conversations, and a saved journal.

SCOPE
This is a local first playable version. Rooms, places and guides are fictional;
the programme contributions are real. The guides use authored conversations,
not a live language model. The collection is curated, not the full programme.
There is no attendee directory or backend account service. Video links open
at their original providers; availability is controlled by those providers.
The app is not published to an external website.

SOURCE
index.html and app/ contain the playable app. The demo/ folder preserves the
earlier video explorations. mockups/ preserves the design concepts.

CHECKS
With a local preview running, python tests/check_app.py exercises mobile,
desktop and compact-phone user journeys using Playwright. Results and review
screenshots are saved in evidence/. The check_scroll.py and check_pace.py
scripts cover Lenis scrolling and the walking speed cap.

See CREDITS.txt for artwork and programme data attribution.

PACKAGE CONTENTS
This snapshot includes the playable app, editable source, local artwork and
Lenis files, original design mockups, both 30-second demo videos and their
editable sources, review screenshots, verification results, and browser checks.
The launcher opens the playable app at the top level of this folder.
