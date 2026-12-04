# Tentatively 725 Slot Machine

The cabinet is the interface. Three.js models the moulded shell, bezel and sprung lever. Four accessible HTML reels sit inside the CRT face so the prompt text, hold controls and focus state stay readable. The case has a CSS fallback and the reels work if the scene cannot load.

The colour field drifts behind the cabinet. The lever swings only during a spin, with reels settling in order. The footer control pauses the background and future spin animations. Reduced motion gives an immediate result.

The four decks contain 40 prompts each, expanded from the 13 November 2026 whiteboard. A spin sets one input, theme, output and design constraint. It creates a seven- or fourteen-day brief with a starting point and midpoint check-in. The research prompt can be taken to an AI agent. Saved notes and prompts use browser storage. Shared links carry the selected prompts and sprint length.

## Run locally

From this checkout, run `python3 -m http.server 8765 --directory dist` and open `http://localhost:8765`. The deployable site is `dist/`. Three.js 0.187.0 is bundled locally. Its MIT licence is in `dist/vendor/three-LICENSE.txt`.
