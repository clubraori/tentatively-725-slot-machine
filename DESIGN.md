# Tentatively 725 Slot Machine

The cabinet is the interface. Three.js models the deep moulded shell, bezel, convex picture tube and sprung lever. Four accessible HTML reels sit inside the CRT face so the prompt text, hold controls and focus state stay readable. The case has a CSS fallback and the reels work if the scene cannot load.

Two soft gradients drift independently under a fixed vignette. A screen-wide CRT grain layer changes between frames and leaves controls clickable. A downward drag loads the lever, then releasing it past the threshold spins the reels. Tap, click and keyboard activation also work. The sound puts the latch, spring chatter and reel stops above the continuous CRT hiss. A bright, metallic three-strike bell rings after the last reel. A quiet CRT hiss starts on the first click, tap or keyboard activation that unlocks browser audio. It loops between spins, across site views and while the page remains open. The Sound control mutes both the hiss and the mechanical effects. Some touch devices provide a short vibration. The footer control pauses the background and future spin animations. Reduced motion gives an immediate result.

The brass faceplate, spring action and separate reel stops draw on the [SFO Museum mechanical gaming exhibition](https://www.sfomuseum.org/exhibitions/games-chance-gambling-devices-mechanical-age/gallery) and the [Nevada State Museum account of the Fey collection](https://epubs.nsla.nv.gov/statepubs/epubs/211385-2007-02.pdf#page=1).

The four decks contain 40 prompts each, expanded from the 13 November 2026 whiteboard. A spin sets one input, theme, output and design constraint. It creates a seven- or fourteen-day brief with a starting point and midpoint check-in. Each built-in theme has a short explanation separate from its investigation prompt. Earlier saved and shared briefs recover context by the existing theme ID and title. The research prompt can be taken to an AI agent. Saved notes and prompts use browser storage. Shared links carry the selected prompts and sprint length.

## Run locally

From this checkout, run `python3 -m http.server 8765 --directory dist` and open `http://localhost:8765`. The deployable site is `dist/`. Three.js 0.187.0 is bundled locally. Its MIT licence is in `dist/vendor/three-LICENSE.txt`.
