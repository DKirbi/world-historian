# Pattern: story drawer

Selecting anything on the chart — a state, an era, an event, a "+N" block, a column head's ruler — opens its **story**: a short newspaper article on the right that tells the record from the chart's data, summarises its Wikipedia article and cites both. Selecting something else changes the story.

## Selection model

**One story at a time.** The story is the selection; there is no separate highlight state.

| Action | Result |
|---|---|
| Select a block, event, era, "+N" or ruler | Opens its story, told from **that column** (`lane`). Replaces any open story. Pushes a history entry. |
| Select a "point of view" inside a story | Opens that story (another country, an earlier or later state, a related event) |
| Double-click an era or empire block | Zooms one level deeper (the old single-click behaviour) |
| Esc, ✕, or browser Back | Closes the story; the trace and dimming go with it |
| Search a state or event | Opens its story and zooms to its years |

While a story is open, the chart shows it:

- the followed state is painted in the selection colour (`--sel`) **in every country**;
- the story's column is framed in ink and its header marked;
- other columns fade to `--dim` (about 40 %), except the followed state's blocks;
- the column is panned into the part of the chart the drawer leaves uncovered — when the story opens, when the drawer is resized, and after a zoom from search or a link lands. After that the reader is free to pan away.

### Deep links

`#<region>/<kind>/<id>[/<column>]`, for example `#europe/state/habsburg-monarchy/slovenia`, `#europe/event/Q83224/united-kingdom`, `#americas/era/andes-early-horizon/peru`, `#europe/stack/germany/1250/1300`. A bare `#europe` still opens a region. A link opens on the story's years. `?lang=sl` sets the language.

## Anatomy (desktop, ≥ 720 px)

```
┌ toolbar ─────────────────────────────── [⤢] [✕] ┐
│ ◎ Show on the chart                              │
├──────────────────────────────────────────────────┤
│ ════════════════════  Oxford rule (3 px + 1 px)  │
│ State                                kicker      │
│ Habsburg Monarchy                    headline    │
│ SLOVENIA, 1516–1805. For 250 years…[2]  standfirst, opened by the dateline │
│ ┌──────────────────────────────┐                 │
│ │  lead image, greyscale +     │  figure         │
│ │  halftone screen             │                 │
│ └──────────────────────────────┘                 │
│ Test engraver; Public domain; via Commons        │
│ T͟he Habsburg monarchy is…  (drop cap) [1]  summary │
│ Continue reading on Wikipedia ↗                  │
│ ─ At a glance ─  facts (data face)               │
│ The same story, seen from  ·  Before it, in …    │  points of view
│ Sources  1. Wikipedia rev…  2. Cliopatria  3. Wikidata │
│ ▸ Behind the record   (provenance, collapsed)    │
└──────────────────────────────────────────────────┘
```

At full width the article becomes a page: the summary sets in two newspaper columns, and facts and points of view move into a sticky sidebar.

**Type** ([research](../research/typography.md)): Roboto Slab for the headline (700, 600 at full width), the drop cap and the labels — kicker, dateline and section heads in tracked capitals; Literata for the standfirst, the summary and the points of view; the chart's condensed sans for facts, captions and provenance. No italic labels.

| Part | Content | Source |
|---|---|---|
| Kicker | Kind: State / State, borders not mapped / Archaeological culture / Era / Battle… / Several states | template |
| Headline | Name in the reader's language: names snapshot, else the title of the reader's Wikipedia article, else the data's English name (marked `lang="en"`) | data + Wikipedia |
| Dateline | Column and years, small caps | data |
| Standfirst | One to three sentences written from the data, each with its citation | template + data |
| Figure | Article's lead image, greyscale, with author and licence from Commons | Wikipedia, Commons |
| Summary | Intro of the article (or the section, for eras that are a heading of a "History of …" article): up to 3 paragraphs / 1,100 characters at the side, 5 / 2,200 at full width | Wikipedia |
| Facts | Years in the column, largest share, area, countries of today, Wikidata dates (state); date, type, place, editions (event); years, columns, dating basis (era) | data |
| Points of view | Same state from its other countries; before / at the same time / after in this column; who held the land at the event; neighbouring periods | data |
| Sources | Numbered, in citation order. [1] is always the Wikipedia article (revision link) when there is one | all |
| Behind the record | The data build's provenance: share table, how an unmapped state or culture was dated and placed, the Wikidata link check, review flags | data |

## Behaviour

- **Non-modal.** The drawer covers part of the chart without resizing it; the chart behind stays interactive so another block can be selected.
- **Resize** by dragging the left edge, or with ← / → (32 px), Home and End on the focused edge. Width is remembered. The chart keeps at least 240 px.
- **Full width** from the toolbar or by double-clicking the edge; "Back to the side view" returns.
- **Focus** moves to the headline when a story opens (no ring: it is not a control). Esc inside the drawer closes it.
- **Motion**: the drawer slides in 200 ms; column fades take 160 ms; both respect reduced motion.

## States of the summary

| State | Shown |
|---|---|
| Loading | The loading ring (`Spinner`, 16 px) with "Loading the article from Wikipedia…" over three grey type lines (a stored story shows almost at once once its region's pack is in; the first story of a region waits for the pack) |
| Ready | Summary paragraphs, drop cap, [1] at the end |
| Reader's language has no article, a stored translation exists | The translation, under a **PREVOD UI / AI translation** tag (sparkle icon + text) and a note that it was translated by AI and not yet reviewed; **Show the English original** swaps in the English text it was made from. Source [1] cites the translated revision and the date |
| Reader's language has no article | English summary with `lang="en"` and a note saying so |
| Reader's Wikipedia cannot be reached, the English text is stored | The stored English summary with a note that the reader's Wikipedia could not be reached (not that it has no article) |
| No article linked (or a list of "+N") | A note that the story is told from the data (none for "+N") |
| Offline / error, nothing stored | "Wikipedia could not be reached…" with **Try again**; the data story stays |
| Lead image cannot be loaded | No figure at all: no empty plate, no caption |

### AI translations

- The mark sits on the summary only: the kicker, standfirst and facts are written from the catalogue and the data, so they are not translations.
- A tag with an icon **and** text (an icon alone does not explain itself, and a tooltip does not work on touch), then one line saying what it means, then the toggle. At full width the mark spans both columns.
- The tag stays after review and changes to *Prevod UI, pregledan* with the reviewer and date: CC BY-SA asks that changes be indicated, and readers deserve to know.
- The translation's headline replaces the English name only when the glossary has none.
- A native article always wins: once the reader's language has one, the drawer shows it and the stored translation is ignored.

## Phones (< 720 px)

For now a phone shows a compact card instead of the drawer: kicker, headline, dateline and **Read on Wikipedia** (the article in the reader's language, else English; the loading ring with "Loading the article link…" while the link is looked up). The full drawer comes to phones later; the same story model will drive it.

## Templates

`src/features/story/templates.ts` holds one pure function per kind — `polity`, `event`, `era`, `stack` — from a `StoryRef` and the region's data to a `StoryModel` (kicker, headline, dateline, standfirst sentences with citation indexes, facts, related groups, sources, article reference, zoom target). The Wikipedia summary is joined in at render time (`useArticle`), so templates never wait on the network and are unit-tested against the real data.

**Writing rules for templates**

- Every sentence is a message in the catalogues, filled with the record's own numbers, and cites where they come from.
- Say only what the data supports. A span's share is its *largest* share over its years, so an event story names who held the land then, without "most of".
- Prefer constructions that need no grammatical gender or case for an inserted name: "the land that is now {lane}" / "ozemlje, ki ga danes obsega {lane}".

**Adding a kind of story**: add a `StoryRef` variant and its hash path in `src/state/url.ts`, a template in `templates.ts`, its messages under `story.*` in every catalogue, and a record component in `Records.tsx` if it has provenance to show.

## Stored stories (decided 23 October 2026)

The drawer is moving off live requests. Wikipedia articles change slowly, so asking for them every time a story opens costs requests (and throttled stories) for no new text. The target:

- **Summaries and translations are stored with the data**: the intro of the reader's-language article where one exists, else the stored translation, with title, URL and revision. The drawer makes no request to Wikipedia, Wikidata or Commons.
- **Images are stored at low resolution, in black and white** (480 px on the long side, one pack per region), with author, licence and the Commons page. Only freely licensed Commons files; the credit says the image was reduced and converted to black and white, as CC BY-SA asks for changes to be indicated.
- **Every drawer keeps the Wikipedia link and the numbered sources**, citing the revision the text came from.
- **A monthly revision check** compares the stored revisions with Wikipedia in batches and re-fetches only what changed. Changes ship as a versioned data update; changed translations are re-translated and marked unreviewed.

### What is stored now (29 October 2026)

- **English text, every story.** `data/stories/en/<region>.json` (`data/tools/fetch_stories.py data en`) holds what the drawer shows for each story key: the intro as plain text, or the section's paragraphs, up to 5 paragraphs and 2,200 characters, with title, URL, revision, short description, lead image (file, thumbnail URL, author, licence, file page) and the day it was read. 5,710 keys, read on 29 October 2026; 36 have no text and tell their story from the data.
- **Citation.** A stored story's source [1] says the day the text was read: *Wikipedia, “Republic of Venice” (English edition), revision 1381773460, read on 10/29/2026.* A stored image credit needs no request to Commons.
- **Pack size.** Europe's English pack is the largest, 5.5 MB (1.6 MB compressed), loaded with the first European story; split it by column group if that first open feels slow.
- **Packs per region, next to the page.** The build (`vite.config.ts`, `storyPacks`) writes `stories/<lang>/<region>.json` and `translations/<lang>/<region>.json` beside `index.html`; the dev server serves the same paths. A story loads its region's packs once (`stored.ts`, `translations.ts`), so the page carries no Wikipedia text: the single-file artifact went from 9 MB to 2.7 MB.
- **Story key.** The English title, or `<title>#<section>` for a section (exact heading, or the cited row of an era read by a resembling heading); the same key finds the stored text and the stored translation (`storyKey`).

**Which text a story shows**

1. The reader's-language pack, when that language is snapshotted and has the key.
2. Else the stored English text, when the reader is English, the language is snapshotted (so no article exists), or a stored translation exists (made because the language had no article). The translation is laid over it as before.
3. Else the live client below, as today; if it fails and English is stored, the stored English with the "could not be reached" note.

**Still live** (tagged `L10N-LATER` in `wiki.ts`): Slovenian articles until `fetch_stories.py data sl` runs on a host that can reach sl.wikipedia.org; the lead image pixels (from upload.wikimedia.org) until the image packs exist; a story whose key is not in the packs.

**Monthly revision check.** `fetch_stories.py data en --check` asks for the current revision of every stored article, re-reads only the newer ones and writes `data/stories/en/_changes.json` (texts that changed, translations to redo). A release then gets the next version in `data/version.json`.

**Images: the artifact limits decide the format.** An artifact version holds at most 511 files and 16 MB per text file (15 MB per binary file), so one file per image (about 5,700) does not fit and a region's images base64-encoded in JSON would pass 16 MB for Europe. The format is decided when the image tool is written; the candidates are small binary packs per group of lanes (480 px grayscale WebP concatenated, with an index of offsets) or the artifact's asset store.

## Wikipedia client

`src/features/story/wiki.ts` uses the MediaWiki Action API (`origin=*`, `Api-User-Agent` header):

1. Title in the reader's language: the English article's language link, else the Wikidata sitelink.
2. Intro: `prop=extracts|pageimages|info|description` in one request (plain text, lead image, revision, URL).
3. Sections (eras that are a heading): `action=parse&prop=sections`, then the section's HTML, reduced to paragraphs without references.
4. Image credit: `prop=imageinfo&iiprop=extmetadata` (artist, licence).

Responses are memoised per URL for the session; a failed request is forgotten, so **Try again** really tries again.
