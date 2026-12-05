# Design notes

Direction: a cabinet workshop's own material, not a SaaS template.

- **Colour**: chalk-grey paper `#e8ebe7`, one brand colour (Shaker green `#234a3b`), oak `#b98350` only for focus rings and wood details. No cream/terracotta, no near-black + neon.
- **Type**: Estedad (variable, OFL), self-hosted via `@fontsource-variable/estedad`. One family, weight does the hierarchy. Never add `letter-spacing` to Persian text: it breaks letter joining.
- **Hero**: the product itself, a before/after slider. It is the single orchestrated motion (one sweep on load). No scroll-fade entrances, no hover lift on cards.
- **Structure only where it means something**: the 3 steps are a real sequence, so they get a line and markers. Projects use natural aspect ratios in columns, not identical cards.

Motion rules (from Emil Kowalski's design-engineering guidance):
- Press feedback `scale(0.97)` on every pressable (160ms, custom ease-out `cubic-bezier(.23,1,.32,1)`).
- Hover effects only under `@media (hover:hover) and (pointer:fine)`.
- Only `transform`/`opacity`/`clip-path` are animated. Slider position is written via refs, not React state, while dragging.
- Never animate from `scale(0)`. No `transition: all`. No `ease-in`.
- Busy buttons blur-crossfade their label (`blur(1.5px)`), not a spinner.
- `prefers-reduced-motion`: movement removed, fades kept.
