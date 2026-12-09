# Design Spec & Architecture Blueprint — Hotel LN Courtyard, Ajmer

Inspired by the layout, color rhythm, editorial typography, and interaction patterns of `https://robertassociety.com/`, re-engineered in pure static HTML5, CSS3, and vanilla JavaScript for **Hotel LN Courtyard** (Shastri Nagar, Near SBBJ Bank, Ajmer, Rajasthan).

---

## 1. Layout & Section Architecture

- **Navigation Pattern (Four-Corner Fixed Viewport Frame)**:
  - Desktop (`>= 960px`): Transparent fixed viewport corner anchors with adaptive contrast over dark and light color bands:
    - Top-Left: `EVENTS` (`pages/events.html`)
    - Top-Center: Editorial script wordmark (`LN Courtyard` → `index.html`)
    - Top-Right: `CHECK AVAILABILITY` (opens interactive availability & direct booking drawer)
    - Bottom-Left: `ROOFTOP & BAR` (`pages/dining.html`)
    - Bottom-Right: `MENU` button (opens full-screen `#E2D9C6` editorial navigation overlay)
  - Mobile (`< 960px`): Collapses into a single sleek fixed top bar (`56px` height, `< 7%` of mobile viewport) holding Brand Wordmark + `BOOK` + `MENU`, preventing vertical clutter or horizontal overflow.
- **Section Order & Alternating Full-Bleed Color Bands**:
  1. **Hero (`#000000`, `100vh`)**: Full-bleed dusk facade photography with scroll-scale parallax, centered stacked editorial lockup (`AJMER · SHASTRI NAGAR` / `HOTEL LN COURTYARD`), primary `Check Availability` CTA, and left-edge editorial callout for group/event inquiries.
  2. **Stay & Rooms Showcase (`#E2D9C6` Warm Cream)**: Manifesto heading (`WARM HOSPITALITY — STAY AS LONG AS YOU LIKE`), overlapping tilted paper-framed photo collage (`rotateZ` scroll-reactive frames), and 3-tier room showcase (Deluxe Room, Executive Courtyard Room, Family Suite) with live booking triggers.
  3. **Rooftop Dining & Bar (`#C79554` Ochre Amber)**: Atmospheric rooftop terrace & bar spotlight, tilted dining photography frames, interactive menu preview tabs (`Rooftop Grill`, `Bar & Craft Drinks`, `Morning Breakfast`), and twin Roberta-style oversized typographic action blocks (`MENU & TABLE BOOKING` / `VIEW FULL MENU`).
  4. **Gallery & Celebrations (`#754940` Terracotta Umber)**: Private parties & event hosting highlight + filterable photo gallery (`All`, `Rooms`, `Rooftop & Bar`, `Facade`, `Events`) with full-screen lightbox viewer.
  5. **Nearby Attractions (`#E2D9C6` Warm Cream)**: Staggered editorial guide to Ajmer & Pushkar landmarks with drive times from Shastri Nagar (Ana Sagar Lake 5 min, Ajmer Sharif Dargah 10 min, Soniji Ki Nasiyan 10 min, Pushkar Lake 25 min).
  6. **Guest Reviews & Rooftop Evenings Carousel (`#C79554` Ochre Amber with `#343537` Charcoal Cards)**: Signature horizontal swipeable dark-charcoal editorial card track with prev/next arrows and toggle between Verified Guest Reviews and Upcoming Rooftop Evenings.
  7. **Location Map & 24/7 Direct Booking (`#754940` Terracotta Umber)**: Embedded Shastri Nagar Ajmer map + 24/7 Reception & WhatsApp direct contact (`091160 11274`) + live availability/inquiry form with real-time tariff calculator and WhatsApp handoff.
  8. **Editorial Footer (`#343537` Deep Charcoal)**: Centered Shastri Nagar address, phone & WhatsApp, twin hospitality highlight panels ("Direct Booking Perks" & "4-Star Hospitality · Near Ana Sagar Lake"), and bottom uppercase utility navigation strip.
- **Grid, Max-Widths & Spacing Scale**:
  - Content max-width: `1280px` (`--container-max`), narrow editorial prose: `760px`.
  - Fluid spacing tokens: `--space-1` (`0.5rem`) through `--space-10` (`7rem`), section vertical rhythm `clamp(5rem, 9vw, 8.5rem)`.

---

## 2. Typography System

- **Google Fonts Match** (closest free match to Roberta's `AS Chateau` geometric-humanist display + calligraphic serif lockup):
  - **Display / Editorial Serif**: `'Fraunces'` (400, 500, 600, italic) — hero wordmark, expressive display lockups, poetic section titles.
  - **Primary UI / Headings / Body Sans**: `'Plus Jakarta Sans'` (400, 500, 600, 700) — uppercase architectural nav labels, section headers, readable prose, tabular pricing/dates (`font-variant-numeric: tabular-nums`).
- **Hierarchy**:
  - Hero Display: `clamp(2.8rem, 6.2vw, 5.5rem)`, line-height `0.98`, tracking `-0.02em`.
  - Section H2: `clamp(2rem, 4vw, 3.6rem)`, line-height `1.08`, `text-wrap: balance`.
  - Card H3: `clamp(1.35rem, 2.2vw, 2rem)`, line-height `1.18`.
  - Nav Corners: `15px–17px`, weight `600`, uppercase, tracking `0.06em`.
  - Body Prose: `15px–16px`, line-height `1.65`, measure `65ch`.

---

## 3. Exact Color Palette

| Token | Hex | Source RGB (Reference) | Usage |
| :--- | :--- | :--- | :--- |
| `--color-obsidian` | `#000000` | `rgb(0, 0, 0)` | Hero dark canvas & scrims |
| `--color-charcoal` | `#343537` | `rgb(52, 53, 55)` | Footer, review/event cards, dark ink |
| `--color-ink-muted` | `#33373D` | `rgb(51, 55, 61)` | Body copy on warm cream |
| `--color-cream` | `#E2D9C6` | `rgb(226, 217, 198)` | Light bands, hero text, photo-frame mats |
| `--color-amber` | `#C79554` | `rgb(199, 149, 84)` | Rooftop & Reviews bands, primary warm accents |
| `--color-terracotta` | `#754940` | `rgb(117, 73, 64)` | Gallery & Contact bands, deep heritage warmth |
| `--color-blush` | `#D5A3BB` | `rgb(213, 163, 187)` | Editorial carousel card titles on `#343537` |
| `--color-champagne` | `#F6DBC3` | `rgb(246, 219, 195)` | Soft highlight text on dark terracotta/charcoal |

---

## 4. Imagery Style & Composition

- **Paper-Mat Tilted Photo Frames (`.photo-frame`)**: Photographs mounted inside subtle warm cream paper borders (`12px–16px` padding, `2px` sharp radius, warm ambient drop shadow) rotated at intentional angles (`-3deg`, `+3.5deg`, `+1.2deg`) and layered asymmetrically beside editorial copy.
- **Aspect Ratios**: `16:9` hero & rooftop wide shots, `4:3` room/dining/attraction cards, `3:4` vertical gallery editorial frames.
- **Overlays**: Measured dark gradient scrim (`rgba(0,0,0,0.62)` to `rgba(0,0,0,0.38)`) ensuring `>= 4.5:1` WCAG AA text contrast over dusk photography.

---

## 5. Animations & Interactions

- **Page Load**: Staggered corner-frame fade-in (`200ms`–`600ms`), hero title reveal (`cubic-bezier(0.16, 1, 0.3, 1)`), subtle initial hero photo zoom settle.
- **Scroll-Driven Motion**: `requestAnimationFrame`-throttled compositor-only (`transform`) subtle parallax scale on hero backdrop and gentle rotation shift (`±3deg`) on tilted `.photo-frame` stacks.
- **Scroll Reveals**: `IntersectionObserver` triggering `.is-visible` (`opacity: 0 → 1`, `translateY(28px → 0)`, `650ms cubic-bezier(0.16, 1, 0.3, 1)`), bypassed instantly under `prefers-reduced-motion: reduce`.
- **Interactive Controls**:
  - Full-screen editorial Menu Drawer with focus management & Esc dismissal.
  - Horizontal carousel with smooth snap, arrow buttons, and drag support.
  - Interactive Check Availability modal & inline booking calculator with live night count, tariff calculation, validation, and 1-click WhatsApp confirmation (`+91 91160 11274`).
  - Filterable Gallery with accessible full-screen Lightbox.
  - Floating bottom-right ochre-amber `#C79554` 24/7 WhatsApp concierge button.

---

## 6. Responsive Breakpoints

- `<= 1200px`: Tighter side gutters (`28px`), scaled display headlines, 2-column room & attraction grids.
- `<= 960px`: Four-corner frame transitions to a single clean top header (`56px`) with Menu Drawer holding all primary & secondary routes; stacked photo-frame collages with gentler rotation.
- `<= 640px`: Single-column stacks, full-width horizontal swipe cards (`86vw`), `44px+` minimum tap targets, zero horizontal scroll.
