# ÉLOIRE — Maison de Parfum

A local React + TypeScript + Vite fragrance portfolio experience, refined in place with GSAP step-based cinematic motion.

## Run

```sh
npm install
npm run dev -- --port 5173
```

Open http://127.0.0.1:5173/ . The server binds to the local computer only.

```sh
npm run build
npm run preview
npm test
```

The production output is `dist/`, suitable for static hosting. No backend, account, payment processing, external form service, or API key is needed. Fonts are bundled locally.

## Supplied assets

- `download.png`: approved 2048 × 672 sanctuary. Optimized without changing its composition to `public/assets/sanctuary.webp` (233 KB).
- `Luxury Fragrance Orb Asset Atlas.png`: first orb extracted with feathered transparency to `public/assets/fragrance-orb.webp` (15 KB), excluding atlas labels and surrounding effects.
- `ÉLOIRE Luxury Perfume Moodboard.png`: visual reference for the wordmark, floral emblem, glass bottle, color palette, and label treatment. The board itself is not placed on the page.
- `Éloire Bloom Perfume Bottle.png`: the photographic primary bottle. A silhouette matte removes the outer background without brightness-keying away the glass. Original proportions are preserved in `bloom-photo.webp`.
- The supplied 1080p, eight-second Flow advertisement: copied locally as `bloom-flow.mp4`. Decoded source frames provide `flow-closed.webp`, `flow-open.webp`, and a photographic cap fallback. The native-video audit is in `qa/media-audit.html`; saved source frames are in `qa/`.
- Rose photography is cropped from the approved garden, with a petal isolated from the supplied atlas. No unrelated imagery is introduced.
- The approved 17 October hero reference supplies four text-free material crops: actual silk folds, plaster, marble paneling, and a marble floor. `node scripts/prepare-hero-assets.mjs` reproduces them from the retained reference in `qa/hero/`; no AI imagery is generated and no screenshot text/product/UI is baked into the page.

All originals remain intact. To reproduce the optimized images, run `npm run assets`. No new AI assets were generated for this build.

The old illustrated bottle remains available as a secondary study, but is no longer the primary product visual. Aube and Veil are clearly fictional variants using the same supplied bottle photograph with restrained color and label treatments. No separate Iris or Sandalwood photographs were supplied: those two existing botanical illustrations are retained, not represented as photographic assets.

## Structure

- `src/App.tsx`: existing scene composition, global mist, independent pearl, navigation, closing, pointer, and motion preference.
- `src/cinematicState.ts`: committed story stops, direction-aware navigation, and wheel-burst gate.
- `src/useCinematicSteps.ts`: complete forward/reverse transitions, bounded input handling, collection handoff, resize settling, and cleanup.
- `src/FlowBottle.tsx`: aligned photo/video presentation, bounded cap playback, reverse seeking, and photographic fallback.
- `src/Bottle.tsx`: photographic Bloom, Aube, and Veil presentations, retained illustrative study, and emblem.
- `src/Botanical.tsx`: botanical artwork.
- `src/Collection.tsx`: perfume selection, notes, prices, and a native accessible inquiry dialog.
- `src/styles.css` and `src/corrections.css`: retained design system plus targeted contrast, composition, video, responsive, and static-reading corrections.
- `src/HeroEnclosure.tsx`, `src/PetalPassage.tsx`, `src/hero.css`, and `src/heroUnveiling.ts`: hero-only chamber materials, stable editorial composition, and the reversible Petal Passage event. Existing ingredient, collection, and Flow timing implementations are unchanged.

## Motion

The active forward sequence is stage 0 hero → stage 1 existing Petal Passage / sanctuary → stage 2 Longevity → stage 3 Concentration → stage 4 Character → existing Botanical Heart/Rose notes (20) → Iris (21) → Sandalwood (22) → Composition (23) → Collection (10). Each distinct gesture advances one scene; the same routes work in reverse. No new camera journey or ingredient presentation was added. The Botanical Heart heading and Rose remain their existing combined entry.

Wheel intent is measured in normalized pixels (including line/page delta modes) and accumulated across small trackpad events. Actual input silence, reversal and renewed acceleration distinguish new intent from decaying momentum. A consumed burst never queues a future transition. Animation completion does **not** reset the last-wheel timestamp or impose a new cooldown; if input became idle during the animation, a fresh gesture can work immediately afterward. Arrow/Page keys, single touch swipes and the visible Previous/Next controls remain available.

`ownedAnimation.ts` gives each timeline or scroll tween one lifecycle owner. Completion, interruption, builder/callback errors and a progress-stall fallback all settle the same promise; the controller synchronizes to a complete scene and releases the lock in `finally`. Superseded runs cannot unlock newer runs. No-op resize events are ignored; genuine geometry changes settle the requested target. Opt-in development diagnostics are available with `?scrollDebug=1` and are disabled in production. Local regression tools, traces and validation live in `qa/scroll-reliability/`.

`FragranceAura.tsx`, `qualityScenesMotion.ts`, `auraTiming.ts` and `fragrance-aura.css` provide three separate scenes, each with a single owned GSAP timeline, stable snapshot and clean exit. Longevity (2.3s) clips the original headline upward, sweeps light over the unchanged glass, counts 00→50, reveals H separately, then its support and fictional-concept disclaimer. Concentration (2.2s) dissolves the previous copy before its letter masks and a gently expanding champagne ring. Character (2.4s) reveals its own masked title and an SVG blush/champagne ribbon followed by three small instances of the existing transparent petal. There are no loops. At no point in these transitions are two quality compositions visible together. Reverse scrolling restores the previous individual quality.

A localized feathered ivory gradient supports the text without covering the entire environment. The bottle stays capped with its existing size/proportions, a contact shadow and a subtle floor reflection. The mobile composition shifts the bottle slightly right; its floor baseline remains unchanged. No cap/video/spray playback or camera journey is invoked. The 50H concept remains explicitly fictional and unverified. Reduced motion uses a single static quality panel with accessible instant-switch tabs and arrow/Home/End navigation; it never displays the three qualities together. `/qa/aura-review.html` provides deterministic initial, exit-gap, counter/ring/ribbon and final frames for all three scenes.

`storyPlan.ts` reserves stages 5–9 for the future camera journey, rose bloom, iris unfolding, sandalwood reveal and ingredient convergence. These are planned contracts only: they have no mounted placeholder screens and are excluded from navigable story stops. The existing product collection remains available at stage 10 (closing at 11). Existing ingredient-note presentations are preserved separately under legacy IDs 20–23, now reachable by normal wheel progression as well as The story and the explicit “Browse ingredient notes” shortcut; they are not claimed as implementations of the planned cinematic ingredient scenes.

`SiteHeader.tsx`, `site-header.css` and `siteNavigation.ts` provide consistent cocoa navigation across scenes, a 500-weight serif logo, 600-weight links, a 91% ivory surface with a fine separator, gold hover/active underlines, and a native mobile navigation dialog. Destinations are unchanged. The dialog provides native focus containment, Escape dismissal and focus return; story gestures are ignored while it is open. Current validation and screenshots are in `qa/quality-scenes/`; earlier passes remain archived in `qa/aura-redesign/`.

The newly supplied 2171×724 panorama is retained as `public/assets/sanctuary-extended-source.png` and encoded without composition changes as `sanctuary-extended.webp`. The visible camera is fixed on its right-hand sanctuary (right 60% presentation window); the left botanical garden is not visited in this pass. `node scripts/prepare-aura-panorama.mjs` reproduces the WebP. No image generation or stretching was used for this implementation.

The first event remains the unchanged 1.7-second Petal Passage using the supplied transparent `passage-petal.png`. The petal begins entirely off-screen left, follows its cubic arc and continuous logarithmic scale progression, and conceals the background change under the blush veil. The bottle and typography do not move. Reverse restores the chamber. The existing gesture gate requires a fresh gesture after the reveal to begin Fragrance Aura. Assets and fonts are decoded before passage playback; reduced motion retains its short background fade. Local frame inspection is available at `/qa/hero-review.html`.

### Retained legacy video study (not the active Scroll 2)

Actual video frame inspection found the closed cap through 3.90 seconds, fully absent at 4.20 seconds, and unsuitable later spray. GSAP seeks the paused video only within 3.82–4.25 seconds over approximately 1.26 seconds; native video playback is never started. The completed cap stage holds the actual capless source photograph indefinitely, with the gold atomizer exposed. Wheel silence is required after cap completion before a fresh gesture can trigger the independent GSAP mist. Reverse seeks the same bounded interval; unavailable video uses actual source-frame/cap imagery. The studio background is softly feathered, not falsely treated as transparent. Static and video bottles never remain visible together.

The separate leftward mist starts at the displayed atomizer. A fixed, opaque ivory layer covers every viewport edge, including the header, before the ingredient state changes. Ingredient transitions last approximately 1.05 seconds; composition approximately 1.75 seconds. Camera adjustments stay small within the approved image crop.

Document scrolling is temporarily clipped only during cinematic stages. Collection/closing restore native scrolling; header links, the skip link, and Escape also provide an exit. Offscreen collection controls are inert until exit. Resize settles the current target rather than leaving partial motion. Cleanup removes the clip, listeners, triggers, and active animations.

The pearl uses its own slow approximately 35-second looping timeline in a safe outer lane. It is independent of the pointer, scrolling, and story stages, ignores pointer events, and pauses in hidden tabs.

The site honors `prefers-reduced-motion`. The footer also has a persistent “Reduce motion” control, which converts the story into normal-flow reading sections. The cursor is gated to fine pointers with hover and disabled in reduced motion. Navigation and perfume selection work with a keyboard.

In reduced-motion reading mode, the hero's “Reveal the sanctuary” control fades the enclosure in 180ms, without moving the drapes or camera. The remaining reading sections retain their existing layout. Development-only `qa/hero-review.html` offers deterministic 0/25/50/75/100% views of the same unveiling builder; it is not included in the production application.

## Demo boundary

Prices are fictional and labeled as demonstration prices. The inquiry validates name and email, then shows a local confirmation. It does not send, store, or log form values. Only the motion preference is stored locally. The brand is identified as a fictional portfolio concept in the footer.

## Visual limitations

The approved image is approximately 3:1, so cover cropping on portrait screens necessarily favors the central landscape over the far-edge foliage and distant angel. The supplied Flow clip retains a gray studio background within a soft product-stage mask; it has no alpha channel. Mist is a layered effect, not fluid simulation. Iris and Sandalwood still need supplied photographic cutouts for a fully photographic botanical sequence.

Seven automated state/gating tests cover delta independence, long inertia bursts, transition-event rejection, fresh post-silk and post-cap gestures, ordered/reverse stops, and boundaries. Browser validation and screenshots are recorded in `qa/upgrade/` and `qa/hero/`. Viewport emulation is not a substitute for physical iOS/Android testing.
