---
name: Bakas
description: A Philippine mining atlas read as a field sampling run from ridge to river mouth.
colors:
  chart: "#f4f5f2"
  card: "#fbfbf9"
  ink: "#1c1f1b"
  muted: "#4a4f48"
  rule: "#cdd1c9"
  chart-hover: "#e8eae3"
  water: "#2e6e72"
  water-deep: "#1d4c50"
  ochre: "#c48a3a"
  laterite: "#a4402a"
  laterite-deep: "#8a3421"
  umber: "#5c3d27"
  tailings: "#8c8d85"
  silt: "#b59a6b"
  gley: "#50685a"
typography:
  display:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "clamp(3.2rem, 9vw, 8rem)"
    fontWeight: 820
    lineHeight: 0.86
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 72"
  headline:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "clamp(2.9rem, 7vw, 6rem)"
    fontWeight: 820
    lineHeight: 0.9
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 72"
  title:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "clamp(2.1rem, 3.8vw, 3.25rem)"
    fontWeight: 820
    lineHeight: 0.98
    fontVariation: "'wdth' 78"
  subtitle:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 750
    lineHeight: 1.1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 88"
  body:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.62
  interface:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 700
    lineHeight: 1
  data:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.78rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.07em"
  figure:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "clamp(2.1rem, 3.6vw, 3.25rem)"
    fontWeight: 820
    lineHeight: 0.9
    fontFeature: "'tnum', 'lnum'"
    fontVariation: "'wdth' 75"
rounded:
  hairline: "2px"
  label: "3px"
  pane: "4px"
spacing:
  gutter: "clamp(1rem, 4.5vw, 4.5rem)"
  header: "4rem"
  rail: "4.75rem"
  target: "2.75rem"
  container: "80rem"
components:
  button-solid:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.chart}"
    typography: "{typography.interface}"
    rounded: "{rounded.hairline}"
    padding: "0.5rem 1.1rem"
    height: "2.75rem"
  button-story:
    backgroundColor: "{colors.laterite}"
    textColor: "{colors.chart}"
    typography: "{typography.interface}"
    rounded: "{rounded.hairline}"
    padding: "0 1rem"
    height: "2.75rem"
  button-story-hover:
    backgroundColor: "{colors.laterite-deep}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.interface}"
    rounded: "{rounded.hairline}"
    padding: "0.45rem 0.8rem"
    height: "2.75rem"
  button-outline-pressed:
    backgroundColor: "{colors.umber}"
    textColor: "{colors.chart}"
  filter-pressed:
    backgroundColor: "{colors.ochre}"
    textColor: "{colors.ink}"
    rounded: "{rounded.hairline}"
    height: "2.5rem"
  sample-label:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    rounded: "{rounded.label}"
    padding: "0.75rem 1rem 0.8rem"
  case-pane:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.label}"
  map-pane:
    backgroundColor: "{colors.water-deep}"
    textColor: "{colors.chart}"
    rounded: "{rounded.pane}"
  tag:
    backgroundColor: "{colors.chart}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    rounded: "{rounded.hairline}"
    padding: "0.2rem 0.5rem"
---

# Design System: Bakas

## Overview

**Creative North Star: "The Field Sample Kit"**

The page is a sampling run from ridge to river. The reader carries a kit: a neutral chart card to read on, a set of Munsell soil and water chips, and labelled sample bottles. Every chapter opens on a full-bleed field of one chip colour, carries a sample-bottle label headed by a place name with mono data lines. Chapters run in descent order, from the ridge to the river mouth. Labels are never numbered or called samples, because nothing on the site was sampled. The water itself clouds as the reader leaves the opener: clear teal mixes toward silt brown with scroll.

Density is that of a field notebook: condensed caps headings set large and tight, a readable serif for every sentence a reader must understand, and monospace reserved strictly for measurements, dates and sample data. Rules are ink hairlines and dotted leaders, never decorative boxes. Depth is almost absent; paper labels are the only thing allowed to lift off a field.

This world replaced an earlier dark-forest-green, amber and cream look set in a serif display. The build deliberately reads on a cool neutral white with soil-coloured fields instead.

**Key Characteristics:**
- Neutral chart-card ground with field ink; colour arrives as whole chapter fields, not as accents sprinkled through text.
- Seven chapter chips (water, gley, ochre, laterite, umber, tailings, silt) shared by bands, rail chips, impact swatches and record markers.
- Sample-bottle labels: white card, heavy ink rule under a mono place name, dotted-leader data rows.
- Archivo condensed caps for display, Source Serif 4 for reading, JetBrains Mono only for data.
- Square-ish geometry: 2-4px corners everywhere; the only round forms are the turbidity tubes and photo anchors.
- A chapter rail whose chip heights match each chapter's length and fill as the reader descends.

## Colors

A cool neutral reading ground with seven muted Munsell field chips, each owning a chapter.

### Primary
- **Clear-River Teal** (water): the opener field, the selection highlight, and the first chip. The colour of the water before anything reaches it.
- **Deep Channel Teal** (water-deep): the map pane ground and the stroke under map labels; the only dark surface outside ink.

### Secondary
- **Ochre 10YR** (ochre): the Atlas chapter field and the system's one active-state colour: pressed filters, selected map pins, the route flow line, focus ring on the compare handle, the selected case row (as a 22% mix into chart).
- **Laterite Red** (laterite): the Stories field, the story button, story place lines, timeline dates and the current timeline marker. Deepens to **Laterite Deep** (laterite-deep) on hover.

### Tertiary
- **Raw Umber** (umber): the Watershed field and the pressed model-stage button.
- **Tailings Grey** (tailings): the Look-for field and the scrollbar thumb.
- **Silt Tan** (silt): the Act field and the source-list markers; also the tint the opener water clouds toward.

### Neutral
- **Chart Card** (chart): page ground, and the text colour on every dark field.
- **Label White** (card): sample labels, case pane, record check, terrain panel; one step brighter than the ground so paper reads as paper.
- **Field Ink** (ink): all body text on light grounds, the rail, the sources band, case meta strips, callouts, and every structural rule.
- **Weathered Ink** (muted): secondary prose, captions, dt labels.
- **Pencil Rule** (rule): hairline row dividers and tag borders. Dotted leaders inside labels use a slightly darker grey (#9aa096).
- **Chart Hover** (chart-hover): the single hover wash for rows and outline buttons on light grounds.

### Named Rules
**The One Field Per Chapter Rule.** Each chapter owns exactly one chip colour, assigned in page order: water, gley (How a mine works), ochre, laterite, umber, tailings, silt. The band, its rail chip and any swatch belonging to that chapter all use the same chip. A new chapter takes a new soil or water chip; it never reuses one.

**Gley Green** (gley): the How a mine works field, its rail chip, look-for notes and current stage marker.

**The Band Ink Rule.** Light chips (ochre, tailings, silt) carry ink text; dark chips (water, gley, laterite, umber) carry chart text. Each band declares its `--band` and `--band-ink` pair together.

**The Ochre Means Selected Rule.** On interactive controls, ochre marks the pressed or selected state, nothing else. Other chapter colours may mark a pressed state only inside their own chapter (umber in Watershed).

## Typography

**Display Font:** Archivo, variable width (with Arial Narrow)
**Body Font:** Source Serif 4, optical size auto (with Georgia)
**Label/Mono Font:** JetBrains Mono (with ui-monospace)

**Character:** Archivo squeezed to 72-88% width and set in heavy uppercase reads like stencilled lettering on a sample crate; Source Serif 4 is the calm field notebook underneath. Mono appears only where a value is recorded.

### Hierarchy
- **Display** (820, clamp 3.2-8rem, 0.86, 72% width, uppercase): the opener headline only.
- **Headline** (820, clamp 2.9-6rem, 0.9, 72% width, uppercase): chapter band headings; sources heading steps down to clamp 2.5-4.5rem.
- **Title** (820-850, clamp 2.1-3.25rem, about 0.95-0.98, 75-78% width): story headings, case detail heading (uppercase), satellite heading.
- **Subtitle** (750-800, 1.05-1.45rem, 1.1, 88% width): timeline entries, step titles, index headings.
- **Body** (400, 1.0625rem, 1.62): all reading copy; lede at clamp 1.12-1.3rem/1.5; measure held to 34-42rem.
- **Interface** (650-750, 0.78-0.95rem): navigation, buttons, captions, credits, row names, all in Archivo.
- **Data** (500-600, 0.68-0.84rem, 0.03-0.08em tracking, often uppercase): label headings, label data rows, dates, case numbers, rail labels, callouts.
- **Figure** (820, 75% width, tabular lining numerals): big numbers in the opener and story sample-data columns, mono-captioned beneath.

### Named Rules
**The Mono Is Measurement Rule.** JetBrains Mono sets only things that are measured, dated, counted or catalogued: label headings, data rows, dates, case numbers, axis ends. Never sentences, never buttons.

**The Tabular Figures Rule.** Every number displayed as data uses tabular lining numerals, and big figures sit in ruled columns with their mono caption below the value.

## Layout

A single long page inside an 80rem container with a fluid gutter (clamp 1rem to 4.5rem). Above 1100px a fixed 4.75rem ink rail sits at the left edge and the body is padded by its width; below that, the rail collapses to a 4px chip strip under the sticky 4rem header (3.5rem under 760px), hidden while the header sits over the opener.

The opener is a full-viewport 12-column grid: sample label top-left (4 columns), turbidity tubes top-right (3 columns), headline across the full width, lede in 6 columns, figures in the right 5. Chapter bands use a 1.5fr / 1fr grid with the heading spanning two rows and the label above the intro on the right. Content sections use asymmetric two-column splits (1.18/0.82, 1.12/0.88, 0.78/1.22) with sticky media or map panes; they all fall to one column at 960px, where stories reorder to heading, then evidence, then timeline.

Vertical rhythm is generous between chapters (band padding clamp 4.5-8.5rem top) and tight inside data (label rows at 0.2rem). Every interactive target is at least 2.75rem tall, filters and small toggles 2.5rem.

## Elevation & Depth

The system is flat. Depth is conveyed by full-bleed colour fields and ink rules, not by shadow. Soft, diffuse shadows appear only under paper objects lying on a field or photograph: sample labels, the map selection tag, map pins and the compare handle. Nothing on the chart ground casts a shadow.

### Shadow Vocabulary
- **Label on field** (`box-shadow: 0 .6rem 1.6rem #0b1f2133`; band labels `0 .5rem 1.4rem #1c1f1b2e`): sample labels lifted off a coloured band.
- **Tag on map** (`box-shadow: 0 .4rem 1rem #0a1f2140`): the map selection tag.
- **Pin and handle** (`box-shadow: 0 .2rem .45rem #0a1f2155`; handle `0 .35rem .9rem #0a1f2155`): small physical markers on the map and the compare slider.

### Named Rules
**The Paper Lifts, Ground Stays Rule.** Only white paper objects resting on a field or image may cast a shadow, and that shadow is soft and tinted toward deep teal or ink. Panes, cards and buttons on the chart ground are flat and bordered instead.

## Shapes

Corners are nearly square: 2px for buttons, tags, chips and callouts; 3px for labels, the case pane, photos and the record check; 4px for the map pane and terrain panel. Containers that need edges use an ink border (1.5px) rather than a fill change. Row structure is drawn with 1px pencil rules, section starts with 1.5px ink rules, and label data rows with dotted leaders. The only rounded silhouettes are the turbidity tubes (round-bottomed, 2rem) and the circular photo anchor points. State changes on small square markers rotate them 45 degrees (timeline marker, source marker) rather than recolouring alone.

## Components

### Buttons
Squared, condensed, quietly confident.
- **Shape:** near-square corners (2px), minimum height 2.75rem.
- **Solid:** ink ground, chart text, Archivo 700 (the rain button). Hover lifts to #333830.
- **Story:** laterite ground, chart text; hover deepens to laterite-deep.
- **Outline:** 1.5px ink border, transparent ground; hover takes the chart-hover wash; pressed fills with the chapter colour (umber in the model stages).
- **On dark panes:** filters sit in a #0f3134 tray with 3px gaps; unpressed text #dfeae7, hover a 8% white wash, pressed ochre with ink text. The map reset is a 1px pale-teal outline.

### Sample Label (signature)
The bottle-style label that names every chapter.
- White card (card) with 3px corners and the label-on-field shadow.
- Mono place name in weight 750 above a 2px ink rule ("Slope"). No number and no "Sample" prefix.
- A data list of 2-3 rows: uppercase mono dt in muted, value in mono 500, dotted leader between rows.
- It always carries data rows. A heading line alone is not a component.

### Chapter Band
Full-bleed field in the chapter's chip colour, padded clamp 4.5-8.5rem on top, holding headline, sample label and a short serif intro.

### Chapter Rail (signature)
Fixed ink column of chips; each chip's height is proportional to its chapter (`--extent`), dimmed at rest (30% chip into ink), filled from the top as the chapter is read, and outlined in chart when current. Vertical mono labels; ends marked with elevation in mono. Collapses to a horizontal 4px strip on small screens.

### Cards / Containers
- **Case pane / record check:** card ground, 1.5px ink border, 3px corners, no shadow; case pane opens with an ink meta strip in uppercase mono.
- **Map pane:** water-deep ground, 4px corners, pale-teal hairline dividers; markers are square card pins with an ink border that rotate on hover and turn ochre when selected.
- **Look-for note:** 13% chip mix into card, 3px corners, a bold uppercase Archivo lead-in.

### Chips / Tags
Mono 0.76rem on chart, 1px pencil-rule border, 2px corners. Descriptive only, not interactive.

### Navigation
Header nav in Archivo 650 at 0.92rem, 2.75rem targets; hover and current state draw a 2px underline that grows from the centre (260ms, ease-out). Over the opener the header goes transparent with chart text. On small screens the nav scrolls horizontally behind a fade mask.

### Data Columns
Figures in a three-column grid under a 1.5px rule, value above a mono caption, columns separated by pencil rules. Used in the opener and under each story's media.

### Timeline
A 1.5px pencil rail with square 0.75rem markers; dates in laterite mono; the current entry's marker fills laterite and rotates 45 degrees.

### Photo Annotations
Leader lines in chart with a faint ink drop shadow, circular anchors, and ink callout tags in uppercase mono.

### Motion
Scroll-driven Three.js scenes (the mine-stage cutaway, the Marcopper valley) render only while their value changes; the watershed morphs between scenarios over 1.4s. Chapter bands arrive with the field above settling into a thin strata edge. Locator maps close in once. Scenes are schematic and say so. Under reduced motion, scenes jump between whole stages.

One easing for everything: `cubic-bezier(.16, 1, .3, 1)`. State transitions run 180-300ms; camera and route moves 760-900ms. Ambient loops (the cue drip, the selected-pin ring) run only when motion is on and stop under reduced motion, as do all transitions on the map, route, timeline and header.

## Do's and Don'ts

### Do:
- **Do** open every new chapter on a full-bleed chip field with a sample label carrying 2-3 mono data rows.
- **Do** pair each chip with its declared band ink (ink on ochre, tailings, silt; chart on water, gley, laterite, umber).
- **Do** reserve ochre for the selected or pressed state of controls.
- **Do** set every number that is data in tabular lining figures, with a mono caption under the value.
- **Do** draw structure with 1px pencil rules and 1.5px ink rules; use dotted leaders inside labels.
- **Do** keep corners at 2-4px and targets at 2.75rem or taller.
- **Do** gate every loop and long transition on the motion setting and drop them under reduced motion.

### Don't:
- **Don't** return to the replaced look: a dark forest-green page with amber accents, cream paper and a serif display face.
- **Don't** set sentences, buttons or headings in JetBrains Mono.
- **Don't** put a shadow on anything resting on the chart ground; only paper on a field or photo lifts.
- **Don't** use a bare uppercase place name or tracked line above a heading as an eyebrow; it belongs inside a label with data rows.
- **Don't** introduce colour outside the seven chips and the neutrals; a new state takes an existing chip, not a new hue.
- **Don't** round containers into pills or soft cards; the round-bottomed tubes are the only soft form.
