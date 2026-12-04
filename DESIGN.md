# Tentatively 725 — design and behavior

The primary question is “What are we making this sprint?” Four whiteboard categories become four lockable reels. The brief follows the reels, with the question, method, output and approach all visible.

The editorial-greeting direction (seed 1177891658) gives the centered 1100px plane, Instrument Sans and Instrument Serif, tonal surfaces and regular figures. Its face is the original whiteboard's four category tints, confined to the prompt data. The pink, yellow, green and lavender identify the source categories; this is an explicit exception to the generic app palette. The four-reel signature is unique to the project. No style redraws.

Library: 40 inputs, 40 thematic intersections, 40 outputs and 40 approach constraints. These are authored prompts rather than researched factual claims. All 160 are browsable, searchable and downloadable. Research-agent prompt export makes live research an explicit next step rather than implying an unconnected AI service.

Saved briefs and notes persist in localStorage, scoped to this browser and origin. This deliberately simple first version has no cross-device account sync. Share links embed only the selected four cards and duration, not notes or archive contents. Custom prompts are local and included in library exports. Browser storage and clipboard failures have download fallbacks.

Responsive grid: desktop 12×77px columns + 11×16px gaps = 1100px. Reels span 3 columns each. Brief spans 9/3. Tablet keeps 4 reels and a 2/1 brief. Phone uses two reel columns, then a single brief column. Reduced motion skips reel cycling. All primary actions are keyboard accessible, dialogs use native focus handling, result announcements use aria-live, and hold state uses aria-pressed.

Verification: real-browser interaction checks covered held-reel stability, free-reel randomisation, all-held disabled state, both sprint lengths, archive creation, notes after reload, library search, selecting a library card and adding/removing a custom prompt. Visual inspector passes at 1440, 768 and 390px. Accepted warning: the 48px serif question follows the dealt editorial greeting specification and gives this occasional-use creative instrument its identity. Lint warnings are date padding, actual subject words (“shadow”, “seamless”), and short contextual introductory lines. No invented sample account data appears. Saved-brief removal offers an undo action.

Visual critique: the four prompts are the dominant block, with the same outer edges as the brief. No chart or invented metric is necessary. Category tints reproduce the whiteboard; all controls are neutral. The phone uses two columns and moves the spin control above the reels, so the main action is visible immediately. Counts are computed from the deck and archive, not hard-coded. No content collisions at the three checked widths.
