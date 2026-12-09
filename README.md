# World History Timeline

**Live:** https://dkirbi.github.io/world-historian/ (published from `main`, see [Published on GitHub Pages](#published-on-github-pages)).

An interactive version of the "wall chart of history" idea. Time runs down the page and each column is a country with today's borders. Each block is a state that held part of that country's territory, from 3400 BCE to 2024.

The MVP covers the whole world in five regions, with 192 country columns and 1,696 records:

| Region | Columns | Records | Of which added from Wikidata / Wikipedia |
|---|---|---|---|
| Europe | 45 | 673 | – |
| Americas | 32 | 226 | 8 states, 100 cultures |
| Oceania | 12 | 36 | 10 states |
| Africa & Middle East | 70 | 419 | 18 states |
| Asia | 33 | 593 | – |

The map data comes from the open Cliopatria dataset (CC BY 4.0); added states, cultures, eras and key events come from Wikidata (CC0), Wikipedia (CC BY-SA 4.0, pinned revisions) and PeriodO (CC0); see `data/README.md`. A world coverage audit (`data/_coverage.json`) lists every piece of land and every source state that no column shows, with the reason.

Every block is also a door: select it and its **story** opens on the right, a short newspaper article written from the chart's data, with the summary of its Wikipedia article and numbered sources. The app speaks **English and Slovenian** (`?lang=sl`).

Open a region directly with a bare anchor: `#europe`, `#americas`, `#oceania`, `#africa-middle-east` or `#asia`. A story has an address of its own: `#europe/state/habsburg-monarchy/slovenia`, `#europe/event/Q83224/united-kingdom`, `#europe/era/scandinavia-viking-age/norway` (see [docs/patterns/story-drawer.md](docs/patterns/story-drawer.md)).

## Run it

```bash
npm install
npm run dev             # http://localhost:5173
npm test                # unit tests for scales, packing, ticks, formatting, data assembly
npm run build           # typecheck + production build in dist/
npm run build:artifact  # one self-contained page in dist-artifact/ (React & d3 from cdnjs)
```

## Published on GitHub Pages

`.github/workflows/pages.yml` runs on every push to `main` (and by hand: Actions → Chart on GitHub Pages → Run workflow). It runs the tests, builds with `--base /world-historian/` so the scripts, region chunks and story packs load from the project path, and pushes `dist/` to the `gh-pages` branch as one fresh commit (the branch holds nothing else, so its history does not grow with each ~22 MB build).

One-time setup in the repository: **Settings → Pages → Build and deployment → Source: "Deploy from a branch", branch `gh-pages`, folder `/ (root)`**. The branch exists after the workflow's first run.

Links work as on the dev server: regions and stories are in the hash (`…/world-historian/#europe/state/habsburg-monarchy/slovenia`) and the language in the query (`?lang=sl`), so no 404 fallback page is needed.

While data is fetched the page shows a loading ring with a label (`components/ui/Spinner`): before the app's script has run (the boot loader in `index.html`), while a region's chunk loads, while a region's story pack or a live Wikipedia summary loads in the drawer, and while the phone card looks up the article link.

## How to use the chart

| To… | Do this |
|---|---|
| Compare countries at one moment | Move the pointer over the chart (tap on phones). The year marker moves, and every column head shows who held that country in that year. |
| See the same moment as a table | Press **"1500 as a list"**, or Enter on the focused chart. |
| Read about a state, era or event | Select its block (or a column head's ruler, or search for it). Its story opens on the right, told from the country you selected it in: that column stays in view and framed, the others fade back, and the state is painted in the selection colour in every country. Select anything else to change the story; select a "point of view" in the story (the same state seen from another country, who came before or after) to follow it. Drag the drawer's edge to resize it, ⤢ to read at full width, Esc or ✕ to close. On phones a card links to the Wikipedia article. |
| Several small states side by side | Where they would be narrower than a tap target (24 px), they gather into one "+N" block; select it for the list, or zoom in to see them apart. |
| Read about the project | **About** in the header (ⓘ on phones). It opens in the drawer on wide screens and as a modal on phones: the sources and APIs the data is read from, how the Slovenian version was made, the research day by day and the chart's limits. Its figures are counted from the data at build time (`scripts/project-stats.mjs`). |
| Change the language | **EN / SL** in the header. The choice is remembered and kept in the address (`?lang=sl`). |
| Narrow the columns | Pick a group chip (Iberia, Andes…) or choose exact countries under **All countries**. |
| Choose the level of detail | Four levels, from the overview down: **Eras** (the periods of each culture area, as wide blocks), **Empires** (the leading state or culture of each country, merged across neighbouring countries), **States** (states that held at least 20% of a country or 100,000 km² of it, plus a lone smaller one) and **Detail** (every state, culture and key event). The level follows the zoom like a map's; the level control jumps to a level around the year marker. Double-click an era or empire to zoom into it. |
| Zoom | Pinch, Ctrl/⌘ + wheel, the + / − buttons, or click a period name on the time axis. Zooming in zooms into the country as well: past a moderate time zoom the country columns widen, around your fingers or pointer, so the stacked blocks of a country are wide enough to read and tap (on a phone one country fills most of the screen and a strip of its neighbours stays in view). All selected countries stay in the chart: scroll sideways to compare them. Wheel scrolls through time; Shift + wheel or a sideways swipe scrolls across countries. |
| Keyboard | Arrow keys scroll, + / − zoom, 0 resets, Shift + ↑/↓ moves the year marker, Enter opens the year list, Esc closes the story. On the drawer's edge, ← / → resize it. |

## Architecture

```
data/                      generated dataset (see data/README.md) + build tools
src/
  data/                    types, region registry, data source (one lazy chunk per region), useRegionData,
                           countryFlags.ts (today's flag per column), polity-hues.json (scripts/gen-colors.mjs)
  i18n/                    locales, ICU message catalogues (messages/en.json, sl.json), names (names/sl.json),
                           locale-aware formatting (format.ts), useI18n; see docs/i18n.md
  lib/                     pure logic, unit-tested
    time.ts                piecewise time scale (antiquity compressed, modern centuries wider)
    ticks.ts               per-segment adaptive year ticks
    pack.ts                packs overlapping spans of one lane into side-by-side columns; caps them at 24 px ("+N")
    spans.ts               detail filter, "who held it in year X"
    events.ts              marker thinning (level of detail by Wikipedia language count)
    levels.ts              the four levels: thresholds by visible years, leaders per column (Empires), era layout (Eras)
    labels.ts              label wrapping and truncation with the measured font width
    flags.ts               a state's flag in a year, Commons thumbnail and file-page URLs
    eraHues.ts             a pastel hue per culture area for the Eras level
    format.ts              English bindings of i18n/format.ts, for code without a reader's language
  state/store.ts           zustand store: lane filter, detail level, events toggle, year marker, the open story,
                           utility panel, drawer size, theme, language, zoom commands
  state/url.ts             story references and their deep links (#region/kind/id/column)
  components/ui/           design-system primitives: Button, IconButton, Chip, SegmentedControl, Popover, Sheet, Modal, Icon, Spinner,
                           CountryFlag (today's flag of a column)
  features/
    timeline/              Timeline (container), useTimelineZoom (d3-zoom), TimeAxis, EraBands, LaneHeaders,
                           EraBlocks (level 1), LeaderBlocks (level 2), SpanBlock + StackBlocks (levels 3–4),
                           EventMarkers, tooltips
    story/                 the story drawer: templates.ts (data → story model, per kind), wiki.ts (Wikipedia client),
                           useArticle, Story (newspaper layout), Drawer (resizable shell), DrawerHost, StoryLinkCard
                           (phones), Records (provenance); see docs/patterns/story-drawer.md
    filters/               FilterBar, PolitySearch (combobox over states and events), CountryPicker
    details/               YearSnapshot (table view), SourcesPanel
    legend/                Legend (key, credit)
    about/                 About (the project page: figures, sources and APIs, the Slovenian version, research log),
                           log.ts (the days of the research log)
  styles/                  tokens.scss (light + dark tokens), global.scss, _newsprint.scss (labels shared by stories and About)
```

**Rendering.** The chart is SVG, rendered by React. d3 only does the maths: `d3-scale` for the piecewise time scale and `d3-zoom` for pan and zoom gestures. Only spans that intersect the visible time window and lanes are rendered. This holds up comfortably at the current size (up to ~2,100 spans per region). If later regions push past ~5,000 visible marks, swap `SpanBlock` for a canvas layer behind the same `PlacedSpan` input.

**Levels of detail.** The chart reads the visible span of years: more than 1,500 years is Eras, 450–1,500 Empires, 120–450 States, fewer is Detail, with an 8% margin so the level does not flicker at a threshold. The design follows a few Laws of UX: a handful of large blocks per screen at the top levels (Hick's Law, Miller's Law, chunking), era blocks that enclose their culture area's columns (Law of Common Region), one wide block for an empire across neighbouring countries (Law of Similarity), whole blocks as tap targets (Fitts's Law), map-like zooming (Jakob's Law) and a level fade of 180 ms (Doherty Threshold).

**Events level of detail.** Each lane's events are thinned per frame by `thinEvents`: the event with articles in more Wikipedia languages wins wherever two markers would sit closer than 22 px, so zooming in reveals more. Labels appear only when a marker has 30 px of room and the column is at least 150 px wide (pick a country group to widen columns).

**Zoom model.** `d3-zoom` owns the time transform (`k`, `ty`). The column offset (`tx`) and width factor (`kx`) are tracked separately in `useTimelineZoom`, because the columns zoom more slowly than time: `kx = (k / 4)^0.7`, between 1 and the lane limit (most of the plot on a phone, a bit over half on a wide screen, so neighbouring countries stay in view). When `k` changes, `tx` is recomputed so the part of the columns under the gesture's centre (the pinch centroid, the pointer, or the middle of the plot for buttons, taps and the level control) stays under it; a pinch that also moves carries the columns along. Drag deltas still pan both axes. `laneZoom` and `anchoredTx` are pure functions with tests.

**Colour.** Colour groups the chart, in quiet pastels; the two vivid things are today's flags and the one selection the reader picked.
- Every state has one pastel hue, the same in every country and region, so an empire reads as one colour across the columns it held (Law of Similarity). `scripts/gen-colors.mjs` assigns the hues (`src/data/polity-hues.json`) by colouring a conflict graph over all five regions, so states drawn next to each other get different hues, and preferably not neighbouring ones on the wheel. Run it after a data rebuild.
- The depth of a state's hue is how much of the country it held: 50%+, 20–50%, under 20%.
- The twelve hues are evenly spaced on the OKLCH wheel and generated in `styles/tokens.scss` (`--h0-1` … `--h11-e2`), so every hue has the same perceived lightness at each step and labels read the same on all of them, in light and dark themes.
- Eras take the hue of their culture area (`lib/eraHues.ts`; neighbouring areas differ), with the area's periods alternating between two shades.
- Hatching means the share counts the state together with its vassals.
- The palest step of a state's hue with a dashed edge is a state added from Wikidata whose territory is not mapped (or a culture).
- A state's block shows its flag of those years in front of its name, where Wikidata records one (`data/<region>/_flags.json`); the flag follows the years at the top of the visible part of the block, so it changes while scrolling. The images are Wikimedia Commons thumbnails at a standard width (60 px); the story's "Behind the record" links each file page with its author and licence.
- Column heads, the country picker and the year list show today's flag of each country (`components/ui/CountryFlag`, from country-flag-icons, loaded in its own chunk after the chart). Columns that combine island countries show a small stack of flags; Western Sahara shows none, as its status is disputed (`src/data/countryFlags.ts`).
- Key events are dark dots ringed in the page colour, so they read on any block; a rail below a dot runs to a multi-year event's end.
- One selection colour (`--sel`) paints the state whose story is open, in every country. While a story is open, the other columns fade to `--dim`.
- "+N" blocks (several small states gathered) are a pale stone with a solid edge.
- Hues tell neighbours apart but are not the only cue: blocks keep their gaps and labels, so readers with colour-vision deficiencies still read the chart; the share depth keeps the order of the old grey ramp.

**Stories.** A story is built by a pure template per kind (state, event, era, "+N") from the region's data, in the reader's language, and printed like a newspaper article: a slab headline (Roboto Slab) over Literata text, a standfirst opened by a dateline, the Wikipedia summary with its lead image in greyscale, facts, other points of view, numbered sources and the record's provenance. The Wikipedia summary is read when the story opens (MediaWiki Action API, in the reader's language where an article exists, else English). Details in [docs/patterns/story-drawer.md](docs/patterns/story-drawer.md); why the chart keeps its form, in [docs/research/chart-forms.md](docs/research/chart-forms.md); the choice of type, in [docs/research/typography.md](docs/research/typography.md).

**Languages.** English and Slovenian. Interface and story sentences are ICU messages; names of columns come from CLDR, names of states, events and eras from a Wikipedia/Wikidata snapshot; years and numbers are formatted per language (`27 pr. n. št.`, `62 %`). How to add a language: [docs/i18n.md](docs/i18n.md).

**Adding a region** (every region so far was added this way):
1. Add the region's box, lanes and period bins to `REGIONS` in `data/tools/build_region.py`.
2. Build and verify it.
3. In `src/data/regions.ts`, set `available: true` and `initialYears` if most records are recent. Add its name, notes and group, period and area labels to every message catalogue (`region.<id>.*`, `group.*`, `period.<id>.*`, `area.*`), and its country names to `src/i18n/names/<lang>.json`.

Each region is bundled into its own chunk (`src/data/bundles/<region>.ts`, plus one line in `BUNDLES` in `src/data/source.ts`). The app loads the open region first and prefetches the others when idle. To serve data over HTTP instead, implement `RegionSource.load()` with `fetch()` against the same paths.

## Known data limits

These come from the source data, not the app (details in `data/README.md` and the "Source notes" under "Behind the record" in each state's story):
- Start and end years follow Cliopatria's map snapshots and can be a few years off textbook dates.
- Some states are modelled unusually. For example, the Kingdom of Great Britain runs to 2024, and the Holy Roman Empire splits into "Minor States" after 1259.
- **In Slovenian**, states, events and eras without a Slovenian Wikipedia article (or a safe Wikidata label) keep their English names: about a third of states and two thirds of key events. Cited era names from "History of …" headings stay in English.
- Records flagged "Needs review" in each region's `_review.json`: 126 Europe, 28 Americas, 4 Oceania, 65 Africa & Middle East, 124 Asia.
- **Americas before 1500:** only a few Indigenous states are in Cliopatria. The chart adds 8 states from Wikidata and 100 dated cultures from Wikipedia's culture lists, without mapped territories, and cited eras for Eastern North America, Mesoamerica, the Antilles and the Andes. Greenland, Lower Central America, Venezuela, the Guianas and the Río de la Plata countries have no cited era before 1492.
- **Sub-Saharan Africa before colonisation:** many states are in the source (Mali, Songhai, Kongo, Axum and others); 18 more (Great Zimbabwe, Mutapa, Benin, Buganda, Kilwa and others) are added from Wikidata without mapped territories.
- **Asia:** the source starts Japan with the Asuka period (540) and the Philippines with Namayan (1202), so earlier centuries there show no state.
- **Oceania before colonisation:** only the Kingdom of Hawaiʻi is in the source. The Tuʻi Tonga Empire, the Saudeleur dynasty and the kingdoms of Tahiti, Samoa and Tonga are added from Wikidata, which gives Samoa, French Polynesia and "Tonga & other islands" their columns.
- **Eras:** cited periods exist for four culture areas of the Americas, Australia, New Zealand, Egypt, Sudan, sub-Saharan Africa (Iron Age and Classic Middle Ages only), Eastern Arabia, Japan, Korea, China (to 221 BCE) and twelve areas of Europe (Scandinavia, Ireland, Greece, the Netherlands, France to 1815, Iceland, Switzerland, Russia, Bulgaria, Croatia, Bosnia and Herzegovina, Moldova). Everywhere else (the rest of Europe, South and Southeast Asia, Central Asia, the Caucasus, the Levant, Anatolia, Mesopotamia, Iran, the Maghreb, Yemen, Polynesia, Melanesia, Micronesia), before an area's first period where its source starts late, and after its last period, each group of countries uses the region's period bins until culture-area periodizations are sourced for them.
