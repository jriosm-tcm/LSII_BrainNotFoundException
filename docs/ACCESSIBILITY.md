# Targeted accessibility improvements

Implemented on Alexis, 10 December 2026.

- Semantic main and navigation landmarks, a keyboard-operable skip-to-content link, and visible keyboard focus.
- Mobile sidebar labels stay available to accessibility APIs even when visually clipped. Decorative icons are hidden from assistive technology.
- Registration constraints are available as persistent text and via aria-describedby.
- Video player has a descriptive name. Comments use a second-level heading and announce loading.
- Studio selection is exposed with aria-pressed. A native details/summary opens a table containing the same daily data as the graph, with scoped row/column headers.
- Reduced-motion media query limits transitions and animations.

## Contrast checks for selected CSS pairs

Computed from the specified foreground and background colors (WCAG relative luminance formula; normal-text target 4.5:1). These are selected static color pairs, not a rendered whole-site audit.

| Pair | Ratio |
|---|---|
| Sidebar secondary text | 7.40:1 |
| Search placeholder | 7.60:1 |
| Authentication placeholder | 6.70:1 |

## Evidence and limits

Jest tests check navigation landmarks, skip-link focus, selected video state and table values. Playwright checks keyboard navigation, focus, accessible names at 375px, registration descriptions and reduced motion. [Initial accessibility validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48543938895); check the latest revision separately.

This is a targeted improvement, not a WCAG conformance claim. Still needed: actual screen-reader testing (NVDA/VoiceOver), full automated page audit, zoom/reflow, contrast on all states, captions/transcripts/audio descriptions as applicable to media content, and manual keyboard testing of all flows.

The two Chromium accessibility cases passed in [run 48543938895](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48543938895); the analytics table test passed in [unit validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48544135516). The latest Docker setup failed on Maven Central HTTP 429, not an observed browser assertion. Responsive reflow checks added separately; see TESTING.md.