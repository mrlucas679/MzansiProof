---
name: MzansiProof
description: A public, community-verified skill-attestation ledger for practical experience.
colors:
  ink: "#071d33"
  ink-soft: "#15334d"
  paper: "#f5f7f4"
  surface: "#ffffff"
  rule: "#b9c3ca"
  rule-dark: "#70808c"
  muted: "#526575"
  signal: "#f5c400"
  signal-dark: "#bb7600"
  verified: "#087a43"
  rejected: "#c52b2f"
  focus: "#007d93"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(3.3rem, 5vw, 5.35rem)"
    fontWeight: 700
    lineHeight: 0.82
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Atkinson Hyperlegible, Arial, sans-serif"
    fontSize: "1rem"
  mono:
    fontFamily: "Cascadia Mono, SFMono-Regular, Consolas, monospace"
    fontSize: "0.78rem"
rounded:
  control: "3px"
  pill: "99px"
spacing:
  compact: "8px"
  field: "12px"
  control: "18px"
  panel: "28px"
  form: "44px"
components:
  button-primary:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 {spacing.control}"
    height: "44px"
  button-primary-hover:
    backgroundColor: "#ffda2e"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 15px"
    height: "42px"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 13px"
---

# Design System: MzansiProof

## Overview

**Creative North Star: "The Public Inspection Docket"**

MzansiProof presents a practical-skill claim as an inspectable operational record, not as a crypto spectacle or a generic editorial card. Deep-ink equipment surfaces frame mineral-white working paper; signal yellow identifies the active commitment, while strict rules, serial labels, evidence hashes, and verdict marks make the contract state readable. The authored Protocol Seal in the hero gives that mechanism a single public-facing emblem: evidence fingerprint, human decision, and on-chain timestamp.

The build is compact and evidence-first. A continuous ledger connects the promise, three custody stages, wallet and contract status, and the tabbed operating bench. Status, restrictions, privacy notes, and review decisions are treated as first-class content, so an on-chain record remains understandable to both public viewers and wallet users.

**Key Characteristics:**

- Industrial condensed headings paired with highly legible humanist reading text.
- Rectangular, rule-bound surfaces with a small 3px control radius, rotated custody markers, and a central circular Protocol Seal.
- Yellow is an action and active-record signal; green and red are textual verdicts, not decorative accents.
- Responsive density preserves the full workflow while progressively collapsing ledger fields and grids.

## Colors

The palette is a dark equipment-and-paper system: ink carries structure, mineral whites carry records, and one warm signal colour directs attention.

### Primary

- **Inspection Signal:** Used for primary actions, active tab underlines, the first custody seal, selection insets, and pending-state dots.
- **Deep Ink:** Used for the top bar, tab rail, text, strong borders, and the durable equipment frame.

### Secondary

- **Verdict Green:** Reserved for verified outcomes and the connected-network indicator; it always appears with a label and icon.
- **Verdict Red:** Reserved for rejected outcomes, destructive review treatment, and error messaging; it always appears with a label and icon.
- **Focus Teal:** Used only for the visible keyboard outline.

### Neutral

- **Mineral Paper:** The main application sheet against a cool exterior background.
- **Record Surface:** White working areas and claim rows.
- **Fine Rule / Dark Rule:** The two-line hierarchy for dividers, field edges, and equipment seams.
- **Muted Ink:** Secondary explanations, labels, and empty-state guidance.

### Named Rules

**The Signal-is-a-Verb Rule.** Use signal yellow for a current action, active state, or pending record—not as general decoration.

**The Verdict-needs-Words Rule.** Verified, rejected, pending, and network states must retain their text and icon or dot; colour never communicates the state by itself.

## Typography

**Display Font:** Barlow Condensed, with Arial Narrow and sans-serif fallbacks.

**Body Font:** Atkinson Hyperlegible, with Arial and sans-serif fallbacks.

**Label/Mono Font:** Cascadia Mono, with SFMono-Regular and Consolas fallbacks.

**Character:** Barlow Condensed makes short headings, labels, and status language feel operational and space-efficient. Atkinson Hyperlegible keeps explanatory and form copy readable; monospace is reserved for exact on-chain evidence.

### Hierarchy

- **Display** (700, `clamp(3.3rem, 5vw, 5.35rem)`, `0.82`): uppercase hero promise.
- **Headline** (700, `2.2rem`, `0.95`): uppercase bench-panel and form headings.
- **Title** (700, `1.05rem`, normal): uppercase custody-stage and status-rail labels.
- **Body** (400, `1rem`, normal): explanatory, form, and record text; lead copy uses `1.05rem/1.55` with a 52ch maximum.
- **Label** (600–700, `0.72rem–0.9rem`, `0.07em–0.1em`): uppercase interface labels; serial data uses mono at `0.78rem`.

### Named Rules

**The Exactness Rule.** Wallet addresses, hashes, timestamps, contract information, and docket serials use the mono face; ordinary prose does not.

## Layout

The app shell is a centred paper ledger capped at 1480px, with a continuous dark top bar, hero, four-cell status rail, and bordered operating bench. The desktop hero uses a .85fr / .52fr / 1.13fr three-part composition: promise and trust docket, authored Protocol Seal, then the custody trail. Forms use .9fr / 1.1fr, claim details use three evidence blocks, and the ledger uses a six-column record grid. Recurrent working gaps and insets are compact (8–18px), panel scale (24–28px), and form/hero scale (40–50px).

At 980px the hero becomes a two-column promise-and-seal row with custody spanning both columns; forms become single-column, status becomes two columns, and the ledger removes a lower-priority claimant field. At 700px the hero becomes one column, the status rail becomes one column, tabs scroll horizontally, custody becomes a vertical inspection trail, and the claim grid reduces to its essential columns. Controls remain usable at narrow widths; no workflow is removed.

**The Record-before-Card Rule.** Use bordered grids, rows, and labelled blocks for operational content; do not introduce detached, rounded-card collections.

## Elevation & Depth

Depth is primarily structural, delivered through contrast, 1px rules, and inset yellow selection markers. The app shell has a diffuse outer lift (`0 14px 45px rgba(7, 29, 51, .14)`); the Protocol Seal has a contained drop shadow, and status dots use a small halo only to show a live network. Expanded records are indicated by an inset left signal rather than a floating shadow.

### Shadow Vocabulary

- **Shell lift** (`0 14px 45px rgba(7, 29, 51, .14)`): separates the centred paper ledger from the exterior canvas.
- **Seal lift** (`drop-shadow(0 10px 13px rgba(7, 29, 51, .12))`): gives the hero Protocol Seal a limited physical presence.
- **Live halo** (`0 0 0 4px rgba(49, 198, 117, .12)`): limited to the connected-network dot.
- **Record inset** (`inset 4px 0 var(--signal)`): marks expanded or active ledger records.

**The Rule-led Depth Rule.** Borders and tonal shifts establish hierarchy at rest; shadows are not a substitute for document structure.

## Shapes

The system is tactile and rectilinear. Buttons and fields use a restrained 3px corner radius; most panels have square corners and a 1px rule. Rotated 45-degree squares mark the brand and custody stages, while the authored Protocol Seal is the deliberate central exception: concentric ruled circles surround an ink shield, a yellow verification line, and a trapezoid evidence plate. Count chips use the remaining full-pill exception.

## Components

### Buttons

Firm operational controls, not soft calls to action.

- **Shape:** compactly rounded rectangle (3px) with a minimum 44px primary-action height.
- **Primary:** signal background with ink text, 18px horizontal padding, 700 weight, and a 1px matching border.
- **Hover / Focus:** hover shifts to the brighter yellow; active translates down 1px; keyboard focus uses the teal 3px outline with 3px offset.
- **Secondary / Destructive:** the secondary action is transparent with a dark rule border; reject keeps the transparent treatment but changes the border and text to verdict red.

### Chips

- **Style:** tab counts and role markers are compact outline pills, using current text colour and a 1px border.
- **State:** the connected-network mark is a labelled dot; status marks pair a check, X, or dot with uppercase verdict text.

### Cards / Containers

- **Corner Style:** square panels; controls alone use the compact radius.
- **Background:** paper shell, white records, and pale tonal sections for form introductions and selected records.
- **Shadow Strategy:** use the shell lift or inset record marker only; follow the Rule-led Depth Rule.
- **Border:** 1px ink for benches and 1px fine rule for internal record divisions.
- **Internal Padding:** 20–28px for ledger and panel interiors; 40–44px for desktop forms.

### Inputs / Fields

- **Style:** white fields with ink text, 1px dark-rule border, compact 3px corners, and 12px by 13px padding.
- **Focus:** the global visible focus outline is teal, 3px wide, and offset by 3px.
- **Error / Disabled:** errors are full bordered message strips with icon and text; disabled controls retain their form but reduce opacity to .52.

### Navigation

- **Style:** a dark, rule-divided tab rail in condensed uppercase display type.
- **State:** active tabs invert to a white surface with a 4px signal underline; hover darkens the rail segment.
- **Mobile treatment:** tabs retain their labels and scroll horizontally instead of wrapping or disappearing.

### Trust Docket

The compact hero trust note anchors the product promise in a bounded, human-readable claim. It uses a dark-rule outline, a shield icon, and a two-line body: a strong statement followed by muted supporting text. Treat it as a contextual assurance block rather than a decorative label.

### Protocol Seal

The hero's authored SVG is the visual signature for the public mechanism. Use it only where the evidence fingerprint, human verdict, and on-chain timestamp are being explained together. It is centred in its own ruled stage, capped at 250px, and has the limited Seal lift defined above; do not substitute generic blockchain, shield, or certificate imagery.

### Claim Ledger

Operational record rows replace generic cards. Each summary row expands into three labelled evidence blocks, with a serial, status mark, exact-data treatment, and an inset signal marker on expansion. The detail reveal is the system's authored motion: a `.32s cubic-bezier(.16, 1, .3, 1)` docket disclosure.

## Do's and Don'ts

### Do:

- **Do** use the ink, paper, fine-rule, and signal system to distinguish durable structure, readable records, and the next action.
- **Do** retain labels, icons, and visible focus treatment for transaction, network, and verdict states.
- **Do** use condensed uppercase type for concise operational headings and mono only for exact chain data.
- **Do** preserve the responsive ledger hierarchy by hiding secondary fields before reducing the essential claim and status information.

### Don't:

- **Don't** use signal yellow as a broad background, decorative glow, or substitute for hierarchy.
- **Don't** turn claims into isolated, soft rounded cards or introduce elevated surfaces without a structural purpose.
- **Don't** use neon Web3 gradients, invented claimant imagery, or colour-only status indicators.
- **Don't** remove the reduced-motion override from state and disclosure motion.
