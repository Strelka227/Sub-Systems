# Design Brief — NERV MAGI Systems Console

## What this is

A phone-first PWA styled as a fictional late-90s military supercomputer terminal,
inspired by the computer interfaces in *Neon Genesis Evangelion*. It already has two
subsystems, **SUPERCOMPUTER** (an animated core-array diagram) and **TIMER** (a
seven-segment countdown). Anything new must look like another panel of the same
machine: same palette, same type, same hard edges, same terse all-caps voice.

**The mood:** amber phosphor CRT in a dark command centre. Dense, technical, slightly
ominous. Every element looks functional even when it is decorative. It should never
look like a modern consumer app.

---

## New subsystem to design

> _[Describe the new part here: what it does, what the user can do, and what data it shows.]_

Name it in-world: `NERV // MAGI-0N // <NAME> SUBSYSTEM`. Its nav tab label is a single
all-caps word or two (e.g. `TIMER`, `SUPERCOMPUTER`).

---

## 1. Colour

Dark background, one dominant accent (orange), and two signal colours used **only** to
convey state.

| Token | Hex | Use |
|---|---|---|
| `--nge-bg` | `#0a0a0a` | Page and modal background |
| `--nge-panel` | `#111108` | Panel and input fills (a warm near-black) |
| `--nge-orange` | `#FF6600` | Primary accent: borders, logos, titles, primary buttons, idle or ready state |
| `--nge-border` | `#FF6600` | Outer frame of each subsystem |
| `--nge-text` | `#FFAA44` | Body text and data values |
| `--nge-muted` | `#664400` | Labels, inactive borders, secondary text, idle circuit lines |
| `--nge-dim` | `#331a00` | Dividers, inactive fills, progress tracks |
| `--nge-green` | `#00FF66` | **Active / running / live / success** |
| `--nge-red` | `#FF2200` | **Alert / depleted / destructive / delete** |
| `--nge-white` | `#FFE8CC` | Rare. Only for "paper" (printer output). |

Translucent tints of the accent:
- Header and nav bars: `rgba(255,102,0,0.07)` to `0.08`
- Button hover: `rgba(255,102,0,0.15)`. Green and red hovers use the same alpha.
- Modal scrim: `rgba(0,0,0,0.78)`

**State colour rules:** follow these strictly.
- Orange = default, standby, ready, external power
- Green = something is happening right now (processing, running, connected, live)
- Red = something is wrong, ending, or being destroyed
- Muted brown = off, inactive, or a label

No blues, purples, greys, or pure white text. No gradients except the scanline overlay
and the translucent tints above.

---

## 2. Typography

- **One typeface:** `Share Tech Mono` (Google Fonts), falling back to `'Courier New', monospace`.
- **ALL CAPS everywhere** in UI chrome. User-entered text and data output can be mixed case.
- **Weight:** normal only. No bold. Emphasis comes from colour and glow.
- **Letter-spacing is the main typographic tool.** Wide tracking makes it feel like a terminal.

| Role | Size | Tracking | Colour |
|---|---|---|---|
| Top nav logo | 12px | 3px | orange |
| Subsystem header logo | 11px | 3px | orange |
| Status readout (header right) | 10px | 2px | green, orange, or red by state |
| Buttons | 9–11px | 2px | per button type |
| Modal / section titles | 10px | 3px | orange |
| Field labels | 9px | 3px | muted |
| Panel titles | 8px | 3px | muted |
| Data keys | 9px | — | muted |
| Data values | 11px | — | text (green `hi`, red `warn`) |
| Footer / ticks / tiny meta | 7–9px | 2px | muted |
| Text inputs | **16px** | 1px | text *(16px stops iOS zooming on focus)* |

Large numeric readouts are **drawn as seven-segment LED digits** on a canvas, not typed in
the font. Unlit segments stay faintly visible, like a real LED display.

---

## 3. Shape, line and depth

- **Border radius: 0.** Everything is square, including indicators.
- **Borders are 1px**, in orange (frames, primary), muted (inactive), or dim (internal dividers).
- **No drop shadows for depth.** The only shadow is **glow**: `box-shadow: 0 0 10px <colour at ~0.35–0.55 alpha>` on active or alert elements, and `text-shadow` / `drop-shadow` glow on lit readouts.
- **Scanline overlay** sits over every subsystem: a `repeating-linear-gradient(0deg, transparent 0–2px, rgba(0,0,0,0.15) 2–4px)` layer, `pointer-events: none`, above content.
- Hierarchy comes from borders and boxes, not from whitespace or elevation.

---

## 4. Layout anatomy

Every subsystem is a **framed unit** with three bands:

```
┌──────────────────────────────────────────────────────────┐  1px orange frame
│ NERV // MAGI-03 // TIMER SUBSYSTEM            STANDBY    │  header: tinted bg, orange bottom border
├──────────────────────────────────────────────────────────┤
│                                                          │
│   main content                          │  side panels   │  body: main + optional sidebar,
│                                          │                │  split by a dim 1px rule
│                                                          │
├──────────────────────────────────────────────────────────┤
│ ● LIVE / CLOCK: 14:02:11    GEHIRN SYS // AUTHORIZED   FRAME 000412 │  footer: dim top border, muted 8–9px
└──────────────────────────────────────────────────────────┘
```

- **Header:** logo on the left (`NERV // … // …`) and a live status word on the right.
- **Footer:** a green live indicator or clock on the left, `GEHIRN SYS // AUTHORIZED` in the middle, and a ticking counter on the right (frame count, task count).
- **Global top nav:** `NERV // MAGI SYSTEMS CONSOLE` plus one tab button per subsystem. The active tab is solid orange with black text.
- Spacing is tight and dense: 6–16px padding and 4–10px gaps. It should feel packed with instruments.

**Diagram-style screens** (like the core array) are authored on a fixed canvas (1280×720)
with absolutely-positioned boxes joined by orthogonal (right-angle only) circuit lines.
The whole stage then scales down uniformly to fit the phone. They are not reflowed.

---

## 5. Components (reuse these)

**Buttons**
- *Primary* (`sc-btn`): orange 1px outline, orange text, transparent. Hover adds an orange tint. Active is solid orange with black text.
- *Danger*: the same button in red.
- *Secondary / small* (`nge-btn`): muted outline and muted text. Hover turns it orange.
- *Role buttons* (`nge-pwr-btn`): the outline colour shows the role (green for internal/run, orange for external/default, red for recharge/reset). When "on", the button fills solid in that colour.
- Disabled: 0.3 opacity with a `not-allowed` cursor.

**Panels:** dim 1px border with `#111108` fill. The title is 8px muted caps with a dim
underline. Content is **key → value rows**, with the key left in muted and the value right in text, green, or red.

**Indicator lights:** 6×6px squares with dim fill and muted border, set in rows of 2–6.
- On: green with a glow, blinking hard (`step-end`, 0.35s)
- Error: red with a glow
- Idle: slow 2.8s orange breathing pulse

**Progress bar:** 6px tall dim track with a muted border. The fill is orange (idle), green
(running) or red (finished). A tick row underneath reads `0% 25% 50% 75% 100%` at 8px.

**Component boxes (diagram nodes):** panel-filled, orange-bordered rectangles. They hold a muted
8px type label (`COMPUTER`, `INTERPRETER`) above an orange name (`CORE-01`) and a row of
indicator lights. When active they get a green border and glow. In alert they get a red border and glow.

**Circuit lines:** muted 1.5px strokes. On activity they flash green or red (stroke 3px with
glow) for about 0.8s, then fade back.

**Modals:** a black scrim over a black box with a 1px orange border and a soft orange glow
(`0 0 24px rgba(255,102,0,0.25)`). They have an orange 10px title with a dim underline and a
muted `×` close that turns red on hover. Buttons inside stack vertically on phones.

**Inputs:** panel fill with a muted border. Focus turns the border orange with no outline ring.

**Log / printout:** a scrolling panel of entries split by dashed dim rules. Each entry has a
`[HH:MM:SS]` muted timestamp, an orange title, and a body in text colour.

**Empty states:** centred muted brackets, e.g. `[ NO ENTRIES ]`.

---

## 6. Motion

Motion should feel mechanical and electrical, never playful.

- **Blinks are hard cuts** (`step-end`), not fades. Alert text blinks at 0.5–0.6s.
- Button state transitions take 0.1s.
- Signal pulses (lines, boxes) light up quickly and decay over about 0.8s.
- Continuous motion such as spinning tape reels is linear, and its speed reflects load.
- Ambient "idle chatter" (random small flashes between components) makes the machine
  feel alive even when the user does nothing.
- No bounce, spring, slide-in, or scale-up easing.

---

## 7. Voice and copy

- All caps, terse, procedural. It reads like a machine status log, not a friendly app.
- Use `//` as the separator in titles: `PAPER OUTPUT LOG`, `DIGITAL INPUT // SELECT MODE`.
- Zero-padded IDs: `TASK-0001`, `CORE-01`, `SKT-03`, `REEL-02`, `FRAME 000412`.
- Status words: `STANDBY`, `ACTIVE`, `CONTINUOUS`, `INTERNAL POWER`, `RECHARGING`,
  `!! POWER DEPLETED !!` (double bangs mark critical alerts).
- Buttons are verbs or modes: `TRANSMIT QUERY`, `SET`, `CLEAR LOG`, `RECHARGE`.
- Pad screens with plausible fake telemetry and units: `3,000 kWh`, `72.00 MW`, `SIZE:031`.
- In-world names to draw on: NERV, MAGI, GEHIRN.

---

## 8. Mobile requirements

- Design at **375×812 first**, then check desktop (about 1280 wide).
- Breakpoint at **760px**. Below it, sidebars stack under the main content, side panels sit two-up, the nav logo takes its own row, and nav tabs share the width equally.
- Tap targets should be at least about 40px tall even though the type is tiny. Get the height from padding.
- Respect iPhone notch and home-bar safe areas.
- Avoid horizontal scrolling. Fixed-coordinate diagrams scale down as a unit.
- The app runs standalone from the home screen, so there is no browser chrome and the dark background runs edge to edge.

---

## 9. Don'ts

- No rounded corners, pill buttons, or soft cards
- No sans-serif or second typeface, and no bold
- No lowercase UI labels
- No colours outside the palette, and no green or red used as decoration
- No elevation shadows, glassmorphism, or blur
- No emoji, icon fonts, or photos. Build icons from squares, circles, lines, and `●` / `×`.
- **Do not reproduce Evangelion's actual NERV logo or other copyrighted artwork.** Keep NERV/MAGI as text-only references.

---

## 10. Handoff constraints (so the design can be built into the existing repo)

- **Stack:** plain HTML, CSS, and JavaScript, with no framework and no build step. The existing code uses inline `onclick` handlers and global functions.
- **Reuse the existing CSS custom properties** (`--nge-*`) and component classes rather than inventing parallel ones.
- A new subsystem becomes:
  - a `<section class="system" id="sys-<name>">` in `index.html`
  - a nav button with `data-system="<name>"`
  - its own `js/<name>.js` and its own clearly-prefixed CSS block (existing prefixes are `sc-` and `nge-`)
- **Offline first.** Add no external dependencies beyond the existing Google Font. New files must be added to `SHELL_ASSETS` in `sw.js`, and `CACHE_VERSION` must be bumped.
- Use relative paths only, because the app is hosted from a GitHub Pages subpath.
- Existing reference files: `index.html`, `css/styles.css`, `js/supercomputer.js`, `js/timer.js`.
