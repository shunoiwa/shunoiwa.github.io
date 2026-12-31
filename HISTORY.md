# HISTORY.md

MUSIC WEAGHK site work history and handoff notes

Last updated: 2026-12-08
Root directory used in the latest work: `D:\shunoiwa.github.io`

This file records the practical history of the site migration and the song list tool so another PC or another editor can continue the project without needing the full chat history.

## Current Site Layout

The site is now intended to run directly from the repository root for GitHub Pages.

Root files:

- `index.html`
  - Formerly `musicweaghk/home.html`.
  - Main home page.
  - Uses `site.css`.
  - Reads `songlist/songdatas.json` to choose a random YouTube video for the hero iframe.
  - Has an embedded fallback list of YouTube videos for local `file://` viewing or JSON fetch failure.
- `scores.html`
  - Score sales / difficulty explanation page.
  - Uses `site.css`.
- `information.html`
  - General information / rules / Q&A page.
  - Uses `site.css`.
- `contact.html`
  - Contact form page.
  - Uses `site.css`.
  - Posts to a Google Apps Script web app URL configured in `CONTACT_ENDPOINT`.
  - The receiver script is kept locally under `scripts/`, which is intentionally ignored by Git.
- `bgm.html`
  - Embeds a Google Apps Script app in an iframe.
  - Uses `site.css`.
- `site.css`
  - Shared CSS for root-level pages.
- `cpi.jpg`
  - Site icon / logo image.
  - Used for navbar icon and favicon / apple-touch-icon.
- `description.json`
  - Help tooltip descriptions for song detail fields.
  - Loaded by `songlist/songlist4.html` via `../description.json`.

Song list folder:

- `songlist/songlist4.html`
  - Main searchable song list page.
  - Uses its own internal CSS and JavaScript.
  - Title is `楽曲リスト | MUSIC WEAGHK`.
  - Navbar links point back to root pages with `../index.html`, `../scores.html`, etc.
- `songlist/songdatas.json`
  - Main song database.
- `songlist/hyp.json`
  - Form code display names, such as `PER`, `BRA`, `WOD`, etc.
- `songlist/inst.json`
  - Instrument classification tree used for filtering and automatic ensemble naming.
- `songlist/maps/*.svg`
  - Optional map SVGs for song details.
  - A map file is displayed when a file named `(SongID).svg` exists, for example `MIX0003-5.svg`.

## Home News

The home page reads `news.json` using `news.js`. NEWS sits between the navigation/video board and the external-link band, following the shared square/green style with left/bottom depth. Entries are newest-first; the latest starts expanded, other titles open their bodies, and the list scrolls independently to older news.

Each JSON array entry has these four fields:

```json
{
  "genre": "info",
  "title": "お知らせの題名",
  "content": [
    "本文の1行目",
    "本文の2行目",
    "[YouTube] https://www.youtube.com/watch?v=VIDEO_ID"
  ],
  "date": "2099-01-01T12:00:00+09:00"
}
```

- `genre`: `music` (notes), `update` (refresh), `info` (information) or `event` (calendar). SVGs are under `icons/news/`; unknown genres use the information icon.
- `title`: plain text. `content` is an array of strings, one rendered line per array entry. A newline-separated string is also accepted. Exact `[label] https://...` / `[label] http://...` lines become safe external links; other content is escaped plain text, never HTML.
- `date`: prefer ISO 8601 with an explicit offset, such as `+09:00` for Japan. A date alone (`2099-01-01`) means 00:00 Japan time; an ISO date/time without an offset also means Japan time. Displayed dates are always Japan time, independent of the visitor's timezone.
- Future entries stay out of the rendered list until their timestamp. A client-side timer reveals them without a page reload and rechecks on focus/visibility changes. This is presentation scheduling, not access control: all JSON is public, and the visitor's clock is used. Existing open articles and focused links are preserved when scheduled news is inserted.
- Edit only `news.json` for the published site or an HTTP local preview; reload to read newly edited JSON. `file://` uses the embedded `news-fallback` snapshot for initial local viewing, like the existing video fallback. Updating JSON alone does not update that snapshot; use HTTP to preview edits directly. Invalid/missing HTTP JSON shows a load error rather than silently using stale fallback data.
- Initial data includes 75 verified public YouTube uploads, with 11 explicitly titled second drafts using the requested update template. All source publish timestamps were obtained from public YouTube watch-page metadata and converted to Japan time without inventing dates. Instagram/BOOTH lines are included only when those URLs exist; purchase guidance is omitted when no BOOTH URL exists. MIX0006 is intentionally excluded for the user to enter.
- Metadata/source/timestamp checks are in ignored `scripts/generated/news-import/youtube-metadata.json` and `seed-audit.json`. Only metadata was fetched: no media was downloaded, no videos were edited, and no authentication files were changed. No song catalog values were modified.
- Private `scripts/test-home-news.cjs` verifies 75 imported records, all revision templates/timestamps, exclusion of MIX0006, six desktop/mobile widths, all four icons, scheduled insertion without reload, Japan-time midnight, stable focus/open state, scrolling, escaped content, error/empty states and the local snapshot. Screenshots are under `scripts/generated/news-qa/`.

## Root Migration Notes

The original project had files under `musicweaghk/`. The files were moved to repository root, and `home.html` became `index.html`.

After the move, these references were updated:

- Root nav links changed from `home.html` to `index.html`.
- `songlist/songlist4.html` nav links changed from `../home.html` to `../index.html`.
- Static link check after this update found `0` local broken links.
- Remaining old `musicweaghk` references in HTML were checked and none were found.

Important Git note:

- `git status` currently shows the old `musicweaghk/` files as deleted and the new root files as untracked.
- This is expected if the move was done manually outside Git.
- Before committing, review the status carefully and stage the new root files plus deletions only if the migration is intentional.
- Old unrelated content such as `gnu/`, `res.html`, `style.css`, and `README.md` also appears deleted in the current status. Confirm those deletions are intentional before committing.

## Shared Navigation

The root pages share a common navbar style from `site.css`.

Current main nav targets:

- `index.html` - Home
- `scores.html` - 楽譜販売
- `information.html` - 情報
- `contact.html` - お問い合わせ
- `songlist/songlist4.html` - 楽曲リスト
- `bgm.html` - BGM

`songlist/songlist4.html` uses equivalent relative paths:

- `../index.html`
- `../scores.html`
- `../information.html`
- `../contact.html`
- `songlist4.html`
- `../bgm.html`

## Home Page Details

`index.html` includes:

- Favicon and apple touch icon using `cpi.jpg`.
- Random YouTube hero video.
- Refresh button for changing the video.
- JSON loading from `songlist/songdatas.json`.
- YouTube URL parsing for regular watch URLs, short URLs, and embed URLs.
- Embedded fallback data in `youtube-fallback`.

If the hero video does not update on GitHub Pages, check:

- `songlist/songdatas.json` exists at the expected path.
- Song entries have `sells.youtube` values.
- Browser console for fetch errors.

## BGM Page Details

`bgm.html` embeds this Google Apps Script app:

`https://script.google.com/macros/s/AKfycbyTd47ADWmA7iUEk7Prc8g5b-BK8kWFf5Swd3cdVXyn7iDYuXyHa6HdnbsIa5Xy10OD-kA/exec`

Earlier in the project, a different GAS URL was discussed. The current file should be treated as the source of truth.

## Contact Form Details

`contact.html` provides a visitor-facing contact form.

The page does not expose the recipient email address. It posts JSON to the Google Apps Script web app URL stored in `CONTACT_ENDPOINT` inside `contact.html`.

The receiver script is kept locally under `scripts/`, which is intentionally ignored by Git so the script body is not published.

Song field behavior:

- The song field appears for every category except `VSTについての質問`.
- The song field is required only for `楽曲についての質問`.
- Song options are loaded from `songlist/songdatas.json`, `songlist/hyp.json`, and `songlist/inst.json`.
- The visitor can filter options by partial song ID or title.
- The selected song is posted as `songId` and `songLabel`.

Setup summary:

- Create a Google Apps Script project.
- Paste the local receiver script from `scripts/`.
- Set Script property `CONTACT_TO` to the recipient email address.
- Deploy as a web app with access set to Anyone.
- Paste the deployed web app URL into `CONTACT_ENDPOINT` in `contact.html`.

## Song Data Format

Each song in `songlist/songdatas.json` generally has this shape:

```json
{
  "id": {
    "form": "PER",
    "number": 4,
    "mov": null
  },
  "title": {
    "ja": "...",
    "en": "..."
  },
  "party": [
    "Instrument 1",
    "Instrument 2"
  ],
  "duration": 180,
  "difficulty": 4,
  "sells": {
    "youtube": null,
    "booth": null,
    "instagram": null,
    "price": null
  },
  "comment": {
    "ja": null,
    "en": null
  }
}
```

Song ID formatting:

- `form` is the 3-letter form code.
- `number` is zero-padded to 4 digits.
- `mov` is appended as `-N` only when not null.
- Example: `{ form: "PER", number: 4, mov: 1 }` becomes `PER0004-1`.
- Example: `{ form: "STR", number: 3, mov: null }` becomes `STR0003`.

Important comment migration:

- Comments were changed from a single shared string/null into language-specific objects.
- Empty comments should be written as:

```json
"comment": {
  "ja": null,
  "en": null
}
```

## Song List Page Major Features

`songlist/songlist4.html` currently supports:

- JA / EN language switch.
- SOLO & DUO and ENSEMBLE sections.
- Song detail cards.
- Song ID display.
- Duration formatting.
- Difficulty letter formatting.
- Detailed instrumentation list.
- YouTube / Instagram / Booth buttons.
- Price display.
- Optional comments.
- Optional map SVG display.
- Field help tooltips from `description.json`.
- High difficulty purchase warning on link buttons for difficulty F/G.
- Local embedded fallback JSON for offline or `file://` viewing.

The page loads:

- `songdatas.json`
- `hyp.json`
- `inst.json`
- `../description.json`

If any fetch fails locally, embedded fallback JSON blocks are used where available.

## Search And Filter Features

The song list search supports:

- Title search.
- ID search.
- Difficulty range search.
- Part count search.
- Duration category search.
- On-sale-only checkbox.
- Instrument filtering.

Difficulty range:

- There are two select boxes: min and max.
- Labels are like `A (Grade 1相当)` through `G (Grade 7相当)`.
- If min and max are reversed, the code automatically treats them as a valid range.

Duration categories:

- Short: `duration <= 180` seconds.
- Medium: `180 < duration < 360` seconds.
- Long: `duration >= 360` seconds.

On-sale filter:

- A song is considered on sale when `sells.price` is not null, undefined, or empty string.

Instrument filter modes:

- OR: show songs containing at least one selected instrument.
- AND: show songs containing every selected instrument.
- Exclude: hide songs containing any selected instrument.

Instrument filter UI:

- The whole instrument filter panel is closed by default.
- Each category is also closed by default.
- Closing a panel does not clear checked instruments.
- Selected instruments are shown as text in the collapsed instrument panel header.
- The instrument panel expands vertically and no longer uses an internal scroll area.

## Instrument Classification And Naming

`inst.json` is now a tree, not just a flat category list.

Supported shape:

```json
[
  {
    "CategoryKey": {
      "name": "日本語表示名",
      "canname": true,
      "insts": {
        "English Instrument Name": "日本語楽器名"
      },
      "groups": {
        "SubGroupKey": {
          "name": "日本語派生元名",
          "canname": true,
          "insts": {
            "Derived Instrument": "日本語楽器名"
          }
        }
      }
    }
  }
]
```

`groups` is optional.

Current examples:

- `Double-Reed`
  - `Oboe`
    - `Oboe Musette`
    - `Oboe`
    - `Oboe d'amore`
    - `English Horn`
  - `Bassoon`
    - `Tenor Bassoon`
    - `Bassoon`
    - `Contrabassoon`
- `Tromba`
  - `Trumpet`
    - `Piccolo Trumpet`
    - `B♭ Trumpet`
  - `Trombone`
    - `Trombone`
    - `Bass Trombone`
    - `Contrabass Trombone`
    - `Cimbasso`

Naming priority in `songlist4.html`:

1. If all counted parts are the exact same instrument, use the instrument name.
   - Example: `Bassoon 1`, `Bassoon 2`, `Bassoon 3` -> `バスーン3重奏` / `Bassoon Trio`.
2. If they are not the exact same instrument but share the deepest common nameable group, use that group.
   - Example: `Tenor Bassoon`, `Bassoon`, `Contrabassoon` -> `バスーンN重奏` / `Bassoon ...`.
   - Example: `Piccolo Trumpet`, `B♭ Trumpet` -> `トランペットN重奏` / `Trumpet ...`.
3. If only the top category matches and `canname` is not false, use the category name.
4. Otherwise, fall back to `hyp.json` form code naming.

Accompaniment handling:

- Parts containing `(accomp.)` are not counted for the ensemble size.
- If counted parts become empty, the code falls back to raw party length.

Normalization for matching instruments:

- Removes parenthesized notes.
- Removes trailing space plus number, such as `Oboe 1` -> `Oboe`.
- Splits multi-instrument part strings on comma and slash.

Important instrument rename:

- `Tenoroon` was replaced by `Tenor Bassoon`.
- Japanese display name is `テナーバスーン`.

## Instrument Range Reference

- `information.html` places the instrument reference immediately after the arrangement section and before Q&A.
- `instrument-ranges.js` reads the existing classification tree and `detail` (also accepts `details`) from `songlist/inst.json`. Instrument names still come from `insts`; no changes to the catalog format are required.
- Each category and nested subgroup uses native collapsible `details`. The first category is initially open; notation is rendered only for visible instrument rows.
- Standard and advanced limits are concert-pitch MIDI values. `transpose` is added to concert pitch for the optional written-pitch view. Null ranges render as unspecified rather than MIDI zero.
- Transposition labels use Japanese interval names (including compound intervals) and German instrument tunings, e.g. `完全4度下（in F）`. The tuning pitch class is the inverse of the concert-to-written offset; German B denotes B-flat, and H denotes B-natural.
- Range captions and accessibility pitch labels also use German note names: C, Des, D, Es, E, F, Ges, G, As, A, B, H, retaining the existing octave numbers. Engraved note pitches are unchanged.
- Instruments without any range limits or nonempty remarks are omitted, even if they have a transpose value. Empty subgroups and parent categories are also omitted. An instrument with remarks alone remains visible.
- VexFlow 4.2.5 is vendored with its license under `vendor/vexflow/`; rendering needs no CDN or remote music font.
- Whole-note endpoints are joined by a solid standard-range line and dotted advanced extensions. Each identical lower/upper limit independently omits its duplicate outer endpoint and dotted extension.
- More than two ledger lines triggers octave notation (`8va`, `8vb`, `15ma`, `15mb`). Standard/advanced endpoints on the same side use a shared octave shift. Actual pitches remain unchanged in labels and accessibility descriptions. Broad ranges use a grand staff.
- Nonempty `description` (or `remarks`, `remark`, `notes`, `note`, `comment`) is displayed as plain text prefixed with `備考：` below the range figure and pitch labels; empty remarks are omitted. The live JSON is fetched on HTTP; file viewing and fetch failures use the embedded `instrument-data-fallback`. Refresh this fallback when editing instrument metadata for offline previews.
- Each category's instrument rows use a two-column desktop grid above 900px. Odd final items occupy only the left column; narrower viewports use one column. Nested classifications retain their own separate grids.
- `instrument-ranges.css` is scoped to the information page. Private regression tests live in ignored `scripts/test-instrument-ranges.cjs` and cover all 66 instruments, duplicate endpoint removal, octave notation, mobile sizing, transposition, remarks, and disclosure keyboard controls.

## Map SVG Feature

Maps are loaded from `songlist/maps`.

Rule:

- If the current song ID is `MIX0003-5`, the page tries to display `songlist/maps/MIX0003-5.svg`.
- If the SVG loads successfully, it appears above the comment field.
- If it fails or does not exist, the map block is removed.
- The map area supports horizontal scrolling for wide SVGs.

## Field Help Tooltips

`description.json` maps detail labels to help text.

Current keys:

- `musicid`
- `duration`
- `difficulty`
- `price`
- `partytitle`
- `links`
- `parts`
- `map`
- `comment`

Difficulty descriptions are special:

```json
"difficulty": {
  "ja": {
    "common": "...",
    "A": "...",
    "B": "..."
  },
  "en": {
    "common": "...",
    "A": "...",
    "B": "..."
  }
}
```

The page displays `common`, then the current difficulty letter's description on the next line.

## High Difficulty Warning

For songs with difficulty F or G (`difficulty` 6 or 7):

- Link buttons show a warning tooltip on hover/focus.
- Japanese warning:
  - `この曲は難易度が高めです。ご購入の際はご注意ください。`
- English warning:
  - `This piece has a high difficulty level. Please keep this in mind before purchasing.`

The tooltip background uses rgba with opacity 0.5.

## Sorting

The song list display is sorted by song ID inside each section:

- SOLO & DUO is sorted by formatted song ID.
- ENSEMBLE is sorted by formatted song ID.
- JSON order is not changed.

## Favicon / Icon

All main pages use `cpi.jpg` as favicon and apple touch icon.

Root pages:

```html
<link rel="icon" type="image/jpeg" href="cpi.jpg">
<link rel="apple-touch-icon" href="cpi.jpg">
```

Song list page:

```html
<link rel="icon" type="image/jpeg" href="../cpi.jpg">
<link rel="apple-touch-icon" href="../cpi.jpg">
```

Browsers cache favicons heavily. If it does not update, force refresh or clear site data.

## Design Notes

Root pages use `site.css` for their existing layout and `theme.css` as the shared visual layer.

The selected design combines the editorial layout, square controls, bold sans-serif headings and strong rules of concept A with the white/deep-green palette of concept B. The wood-texture concept was rejected.

- All six HTML pages load `theme.css` after their original styles.
- Desktop navigation, main content and footer are centered with a maximum width of 1180px; a 1920px viewport has 370px side margins.
- Mobile content retains 16px side margins.
- Alternate instrument names stay blue; required form markers and error states stay red.
- YouTube, BOOTH and Instagram link colors retain their separate semantic colors.
- The home page uses the selected third layout (song-list-first). `home.css` contains its dedicated compact grid styles and loads after `theme.css`.
- The song list is the primary green tile; score sales and information sit below it, with the random YouTube player beside them on desktop.
- YouTube, BOOTH and SNS links are grouped in an unframed resource band below the grid. Internal tiles navigate in the same tab; external links open separately.
- The existing random-video script and fallback data remain unchanged. The refresh control uses a Lucide icon, as do the tile arrows.
- At smaller widths, navigation tiles precede the video; the desktop maximum content width and mobile side margins are unchanged.
- These changes are local source edits, not a deployment or a Git commit.

Framed surface depth:

- Closed rectangular frames no longer emphasize only one thick border. Home navigation tiles, information cards/callouts, primary buttons, song summary/detail cards and the score difficulty bubble use uniform 1px borders with a sharp, unblurred shadow offset left and down.
- `theme.css` opts only the affected surfaces into colored depth, leaving the general no-shadow reset intact. Depth is 3px for primary buttons, 4px for song summaries and 5px for larger surfaces. Normal surfaces use the existing green palette; callouts retain gold, and difficulty bubbles follow their selected grade color.
- `home.css` limits the new depth to framed tiles in `.home-board`, not the unframed resource band. `scores.css` preserves the speech-bubble pointer and movement while replacing its thick top border. Unframed contact sections, section dividers, navigation underlines and eyebrow markers are unchanged.
- Private `scripts/test-frame-depth.cjs` checks all six pages at 1440px, 390px and 320px, including computed border widths/shadow offsets, hover states, several difficulty selections, setup-overlay loading/closing and page overflow. Screenshots are under `scripts/generated/frame-depth-qa/`. Sidebar, part-note and optional-part regressions pass. The standalone setup suite's full-catalog parity assertion flags a pre-existing comment mismatch between JSON and the embedded fallback; no catalog data was changed in this styling task.

`songlist/songlist4.html` keeps its internal layout CSS and JavaScript. Do not replace it with `site.css`; its shared visual overrides come from `../theme.css`.

Song list motion:

- Opening and closing details retain the summary buttons instead of rebuilding the whole list. The plus mark rotates 135 degrees and transitions its colors over 400ms.
- Detail panels fade in/out over 260ms, including when switching songs. A reversed fade resumes from its current opacity; closing panels are inert until removed.
- Alternate-instrument part cards flip around the vertical axis over 400ms. Labels change halfway through the flip, with rapid clicks reconciled to the last requested selection.
- Reduced-motion preferences skip the scripted fades and flips; CSS transitions are also reduced.

Optional song parts (2026-12-06):

- `songlist/songlist4.html` treats a trimmed instrument name ending in a half-width space plus `(opt.)` as optional, case-insensitively. Any marked name in an alternative-instrument array makes the entire part optional. Missing spaces and text after the marker are not accepted.
- Optional parts are excluded from both instrumentation naming and effective player counts. The all-accompaniment fallback also excludes optional parts; an all-optional song has a zero effective count.
- Detailed instrumentation retains the original order, indices, P1/P2 difficulty mapping and alternative toggles. Optional parts display `[o]` (taking precedence over accompaniment `[a]` if both apply); other accompaniment parts still use `[a]`. Display names omit only valid trailing markers. The additional `オプション` / `Optional` badge was removed on 2026-12-08; `[o]` remains.
- The embedded catalog was refreshed to all 75 current songs, including WOD0028. Its actual data is tested as a saxophone quintet with six displayed parts, with Drumset `[o]` retaining its original P6 grade E-. Keep this backup synchronized when adding songs for local file viewing.
- Instrument filtering still searches optional parts with the existing main-instrument matching rules. No catalog entries are reordered or rewritten.
- Private tests in ignored `scripts/test-songlist-optional.cjs` compare existing song headings/counts against HEAD and use temporary browser fixtures for optional-part classification, filters, localization, alternatives, difficulty alignment and narrow layouts.

Song-list search and filter sidebar:

- `songlist/filters.css` is a song-list-only layout layer loaded after `theme.css`. The existing content width and desktop margins are retained, with a 280px left sidebar and the results grid to its right. The sidebar sticks below the measured site header and scrolls independently when needed.
- At widths up to 1000px, the same filter controls move into a native left-side dialog. There are no duplicate IDs or separate filter values. The filter button shows the number of active condition groups; the result button shows the live match count. Apply, close, outside click, Escape and Enter in a search field dismiss the dialog; focus and background scrolling are restored. Enter during IME composition is ignored. Resizing back to desktop restores the sidebar without losing conditions.
- Title, ID, overall-grade bounds, player count, duration, sale status and instrument OR/AND/exclusion behavior are preserved. The reset icon clears every condition and restores OR mode. Instrument families remain collapsible; the outer instrument selector is initially open. Compact difficulty selectors show A-G.
- Result details respond to their available column width, and help/purchase-warning bubbles are aligned within their own information sections to avoid horizontal overflow. Existing comments, part-note tooltips, alternate flips and recommended setups remain independent.
- Existing manual catalog edits are preserved; the embedded local fallback was synchronized with the current JSON, without changing `songdatas.json`.
- Private `scripts/test-songlist-sidebar.cjs` covers eight widths (320-1920px), all filter families, zero results, live counts, resets, localization, persistence, drawer dismissal, focus, resizing and catalog preservation. Desktop/mobile screenshots are under `scripts/generated/sidebar-qa/`. Part-note, optional-part and recommended-setup regression suites also pass with the new responsive filter workflow.

Song and part notices (2026-12-08):

- Correction (2026-12-11): existing song-level `comment` remains an independent, normally colored `コメント` / `Comment` block at the end of the detail information grid. It was incorrectly moved below the title and styled as a warning during the part-note work; that conflation is now reverted. Comments retain their existing language fallback, line breaks and HTML escaping, and blank comments produce no block. No separate song-wide warning field currently exists in the catalog, so `comment` is not repurposed as one. Per-part notices are unchanged.
- Optional `partNotes` is independent from `comment`. Null/missing values are empty; `P1`, `P2`, etc. refer to the original `party` indices, including accompaniment and optional parts.
- Each active-language part note combines `common` once with `byInstrument` for only the selected instrument. Lookup uses the exact original instrument name, including spaces, `(accomp.)` and `(opt.)`; display labels are never used as lookup keys. Missing JA/EN text does not fall back to another language.
- A Lucide triangle-alert button appears at the part card's right edge only when the active instrument has text in the current language. Alternative flips update both the label and active note. Lucide's ISC license is bundled under `vendor/lucide/`.
- A shared plain-text tooltip outside the cards supports hover, keyboard focus, Escape, tap/click pinning and outside-click dismissal. It stays within viewport bounds and remains hoverable. Note text and song comments preserve internal line breaks and are escaped, never interpreted as HTML.
- Private tests `scripts/test-songlist-part-notes.cjs` exercise temporary fixtures, raw-key matching, independent languages, sparse part IDs, XSS escaping, touch/keyboard/hover, viewport fitting, and fetched/embedded data paths. No test notices are written to the catalog.

Percussion instrument sizes and recommended setups (2026-12-11):

- All nine PER songs now have JA/EN `partNotes` for required keyboard-percussion model sizes, based on the MusicXML range analysis. Notes use original catalog P1/P2 indices, not XML part IDs; PER0001's extra XML part does not shift its catalog notices.
- Combined instrument parts list both required models in one common note. PER0002's three shared-marimba parts each identify the 5-octave model. Existing PER0008 P3 instrument-specific text is preserved without a duplicate common notice. New notices include the sounding range of the model; no ratings or score files were changed.
- The song-list embedded catalog is synchronized with `songdatas.json`, including existing user edits, for local file viewing.
- `songlist/pos/PER0008.svg` is a published copy of the release tool's recommended setup. Add further diagrams as `songlist/pos/SONGID.svg`; the matching detail card reveals its rounded `おすすめ配置` / `Recommended Setup` button immediately after the instrumentation/title help mark only after the SVG loads successfully.
- The diagram opens as an image in a native modal dialog, without injecting SVG markup. The close button, outside click and Escape dismiss it; focus returns to the opener, background interaction/scrolling is blocked while open, and the layout fits desktop/mobile viewports.
- Private `scripts/test-songlist-setup.cjs` verifies all nine songs' notices, preserved existing notes, catalog/fallback equality, HTTP/file diagram discovery, missing diagrams, localization, modal focus/closing, and desktop/mobile screenshots. Existing optional-part and part-note regression tests also pass.

Song difficulty data and part cards:

- `difficulty.overall` is the overall A-G string used in summaries, details, filters and purchase warnings. The visible label is now "総合難度" / "Overall Difficulty".
- `difficulty.parts` supplies individual score-part grades, matched by `P1`, `P2`, etc., including accompaniment. Grades such as `B+` and `F-` appear in a small bordered badge interrupting the card's upper-left border.
- Part ratings require only `id` and `grade`; `name` is not read. Instrument labels continue to come from `party`. All 71 songs were also tested with the `name` properties omitted from the JSON response.
- Part backgrounds interpolate through the score guide's pale blue, neutral midpoint and pale red stops. Plus/minus grades shift the color by one third of a level. Unrated cards stay neutral, without an invented grade.
- The former separate part-difficulty block is integrated into detailed instrumentation. Alternative buttons, their blue labels and flip animations are retained; switching alternatives does not invent a separate rating.
- Instrumentation entries remain intact, including comma-grouped instruments and alternative instruments. MIX0001 now has eight matching score-part ratings; its combined Drumset/Vibraphone entry remains a single card rated D. The embedded local backup is synchronized with the corrected JSON.

Catalog maintenance on 2026-11-01:

- Removed both language comments from WOD0002 (GANZ), MIX0004 (Nyx), and WOD0025 (The Final Dance), since their difficulty descriptions were stale.
- WOD0012 now links to `https://youtu.be/ThNEBdms1Jg`. Both the song-list embedded catalog and the home page's embedded video ID were updated.
- Regenerated `sitemap.xml` with six URLs. At the user's clarification, MusicXML re-export is limited to WOD0012. Exported `D:/作曲/完成/MS3/偏愛.mscz` to the release tool's `files/xml/WOD0012.xml`, verified five parts and 84 measures, and confirmed the original score hash is unchanged. Regenerated `songlist/maps/WOD0012.svg` from that XML with an explicit song ID. No other song's re-exported XML was installed; a temporary batch export was canceled.
- Verified all 34 overall-grade changes against the release tool's existing thumbnail manifest: current grades, image hashes and dimensions match, with prior `api_confirmed` upload records for all 34. No duplicate uploads were performed in this task.
- WOD0012's overall grade remains C, so its thumbnail does not need a grade update. The private, Git-ignored `scripts/export-henai-musicxml.py` exports only WOD0012; `scripts/refresh-song-assets.py --id WOD0012` regenerates only its map. Local verification reports remain under `scripts/generated/`.

Score difficulty guide:

- `scores.css` styles a native vertical range control on `scores.html`: A is at the bottom (pale blue), G at the top (pale red).
- The rail and A-G labels also select their grade directly. A visual thumb overlays the transparent native thumb, smoothing each step during clicks and dragging over 220ms. The native input still owns pointer and keyboard interaction.
- A speech bubble follows the selected position and displays that grade's original explanation.
- The guide spans the same full content width as the page's other sections. The four notes beneath it use a plain bullet list, with their text preserved and the former card headings removed.
- The original `.difficulty-list` remains the single source for all seven descriptions and is shown when JavaScript is unavailable. Enhancement hides it only after the interactive guide is initialized.
- Keyboard navigation uses the native range input, and the bubble announces changes with `aria-live`. Responsive positioning follows size changes, and reduced-motion settings disable its movement transitions.

## Encoding Notes

All files should be UTF-8.

A previous edit accidentally turned Japanese text in `inst.json` into `????` because of shell encoding. This was repaired.

To avoid the same issue:

- Use an editor that writes UTF-8.
- If scripting with PowerShell, explicitly use UTF-8.
- For Python scripts, read/write with `encoding='utf-8'`.
- Be careful when putting Japanese directly inside PowerShell here-strings; verify after editing.

Recommended quick check for `inst.json`:

```powershell
Select-String -Path .\songlist\inst.json -Pattern '\?'
```

This should return no suspicious replacement characters for Japanese text.

## Verification Summary

Last known verification:

- Static local link check returned no broken local links.
- `index.html` script blocks were OK.
- `songlist/songlist4.html` script blocks were OK.

Useful verification ideas:

- Run a local static link checker after moving files.
- Parse embedded JSON script blocks with Node before committing.
- Open `index.html` and `songlist/songlist4.html` in a browser and check the console.
- On GitHub Pages, check that JSON fetches work under the deployed path.

## Suggested Next Tasks

- Decide whether old deleted directories such as `gnu/` and old `musicweaghk/` should really be removed in Git.
- Stage moved files carefully.
- Test GitHub Pages after push, especially JSON fetches under `songlist/`.
- Consider extracting shared nav/footer into a small generation workflow later, because all pages currently duplicate that HTML manually.


