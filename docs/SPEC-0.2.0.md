# TBT Search Table 0.2.0 — icons, one-line tags, Open / Copy link

The VIP page's search table gets four changes. Mariusz approved the prototype on 9 Dec 2026.

1. **Category** shows an **icon** instead of the name.
2. **Tags** sit on **one line** that scrolls sideways with a ▶ / ◀ button, so every row is the same height.
3. **Level** shows an **icon** instead of the text badge.
4. **Open** opens a small menu with **Open link** and **Copy link**, like OneDrive.

Icons are set in **Settings**, so Mariusz can add or change them without new code.

The look is set by the approved prototype `docs/prototypes/search-table-0.2.0.html` (Mariusz adds it to the repo). The prototype's round coloured circles are **stand-ins**: the preview couldn't load images from thebluetree.pl. The real icons are the image URLs below. When this spec and the prototype disagree on looks, the prototype wins. When they disagree on behaviour, this spec wins.

Repo: `aparatofan/tbt-search-table`. Current release 0.1.1. **No schema change** (`TBTST_DB_VERSION` stays `1`).

## Decisions (locked)

| Topic | Decision |
|---|---|
| Category cell | The category's icon at 48×48 px, centred. Hovering shows the category name (`title`). Screen readers get it through `role="img"` and `aria-label`. If the category has no icon, or the image fails to load (`onerror`), the cell shows an **initials badge** instead (see the next row). |
| Initials | **Amended after Phase 0 (9 Dec 2026):** first, the words *and*, *&*, *the* and *of* are skipped (any case), unless that leaves no words (*Quote and question* → **QQ**, *Travel and nature* → **TN**, *The arts* → **AR**). Then: two or more words: the first letter of each of the first two words (*Matching Game* → **MG**, *Business English* → **BE**, *English grammar* → **EG**). One word: its first two letters (*Test* → **TE**). Upper-case. The badge is a 48 px circle, `--tbt-selected-bg` background, `--tbt-blue` text, Roboto 700 14px, with the same tooltip and `aria-label`. |
| Level cell | The level icon at 44×44 px, centred, with the tooltip "CEF B2" and `aria-label` "Level B2". If there's no icon for that level, or the image fails, the cell shows the current text badge (`.tbtst-lvl`). |
| Filters | Unchanged. The Category and Level dropdowns stay as text. Sorting by Category and Level still uses the names. |
| Tags cell | One line (`nowrap`), scrolls sideways (`overflow-x: auto`), and the scrollbar is hidden. When there are more tags to the right, a round **▶** button sits at the right edge, and the tags fade out under it (`mask-image`). Once scrolled, a **◀** button appears on the left in the same way. Each click scrolls by 70% of the visible width, smoothly. A trackpad or shift + wheel scroll works too, and the buttons update on `scroll` and on resize (`ResizeObserver`). Clicking a tag still puts it in the Tags filter. |
| Row height | Every row is the same height: 84 px, with the cells vertically centred. Titles stop after **2 lines** with "…" (`-webkit-line-clamp: 2`), and hovering shows the full title (`title`). |
| Open menu | The Link cell has the **OPEN ▾** pill (`aria-haspopup="menu"`, `aria-expanded`). Clicking it opens one shared menu under the pill, right-aligned, or above it when there's no room below. It has two items, each with an icon as in the prototype: **Open link** (globe) and **Copy link** (chain link). |
| Open link | A real `<a>`. Links to this site open in the same tab, links to other hosts (Multidecker etc.) in a new tab with `rel="noopener"`, as in 0.1.x. |
| Copy link | `navigator.clipboard.writeText( url )`, then a toast at the bottom: "Link copied". If that fails, a hidden `<textarea>` + `document.execCommand('copy')` fallback. If that fails too, the toast says "Couldn't copy the link". |
| Menu behaviour | Clicking outside, `Esc` (focus goes back to the pill) and scrolling the page close the menu. Clicking the same pill again closes it. When it opens, focus moves to Open link. ↑ / ↓ move between the two items. Only one menu is open at a time. |
| Phones | Not a target (Nov 2026). Keep the existing stacking below 600 px. The tags scroller and the menu just have to work there. |

## Icons (Settings)

A new **Icons** section in Search Table → Settings, below the current fields, has two lists:

- **Category icons:** one row per category in `TBTST_Rows::categories()` (WordPress categories, the five tools and the extra categories). The order is the same as in the admin dropdowns. Each row has the category name, a preview (the icon, or the initials badge when it's empty), a URL field, and a **Choose…** button. **Choose…** opens the Media Library picker (`wp_enqueue_media()`, `wp.media`, images only) and puts the picked file's URL in the field. Next to it is **Clear**.
- **Level icons:** six rows, A1–C2, built the same way.

New categories show up in the list by themselves, with an empty field.

**Storage.** Two new keys go in the existing option `tbtst_settings`. They are additive, so the old keys stay as they are:
- `cat_icons`: a map from `TBTST_Format::cat_key( name )` to a URL. Keying by `cat_key` means *Tests & Quizzes* / *Tests and Quizzes* and differences in case all find the same icon.
- `level_icons`: a map from `A1`…`C2` to a URL.

Values are saved with `esc_url_raw`, http/https only, and empty ones are dropped. **`TBTST_Settings::save()` builds the option from scratch, so it must write both new keys** (from the request, or the stored value when the request doesn't send them). Otherwise saving any other setting would wipe the icons. Until the icons are first saved, `get()` returns the defaults below.

**Default category icons** (matched by `cat_key`; `U` = `https://thebluetree.pl/wp-content/uploads/`):

| Category | Icon |
|---|---|
| Learn more words | `U2021/02/LE-LMW-150.png` |
| HBR (exact name confirmed in Phase 0) | `U2026/08/tbt_hbr_150.png` |
| Talking Picture | `U2026/07/tbt_tp_150.png` |
| Health and fitness | `U2021/02/GI-Health-and-fitness-150.png` |
| What do you think | `U2021/02/GI-Opinion-150.png` |
| Surprise me | `U2020/04/icon_surprise_colour.svg` |
| Culture | `U2020/05/icon_culture_colour.png` |
| Entertain Yourself | `U2020/03/icon_entertain_yourself_colour.png` |
| Wise quotes | `U2020/03/icon_quotes_colour.png` |
| Everyday English | `U2020/05/icon_everyday_english_colour.png` |
| Tests and Quizzes | `U2020/05/icon_test_your_english_colour.png` |
| Science stuff | `U2020/03/icon_science_colour.png` |
| Personal productivity | `U2020/03/icon_personal_productivity_colour.png` |
| How to learn | `U2020/03/icon_learn_from_TED_colour.png` |
| The arts | `U2020/03/icon_arts_colour.png` |
| Travel and nature | `U2020/03/icon_travel_colour.png` |
| Better writer | `U2020/03/icon_better_writer_colour.png` |
| Man and Society | `U2021/02/icon-man-and-society.png` |
| Better communicator | `U2020/03/icon_better_communicator_colour.png` |
| How to say it 1 · How to say it 3 | `U2026/08/tbt_htsi_Asset-5150.png` |
| Lucy | `U2024/10/Asset-178.svg` |
| Multidecker | `U2020/04/Multidecker-Fiszki.svg` |
| Mind-maps | `U2020/04/mind-map_icon2.svg` |
| Language Games | `U2020/04/products-games.svg` |
| Swipe | `U2026/08/tbt_swipe_svg.svg` |
| Drill | Translation Drill's own `assets/img/drill-icon.svg`: `TBTD_URL . 'assets/img/drill-icon.svg'` when `TBTD_URL` is defined, else none |

These have no default, so they show initials until Mariusz picks an icon: **English grammar** (EG; the URL he gave was the Wise quotes icon), **Learn from TED** (LT), **Business English** (BE), **Matching Game** (MG), **Test** (TE).

**Default level icons:** `U2020/01/cef-a1.png`, `cef-a2.png`, `cef-b1.png`, `cef-b2.png`, `cef-c1.png`, and for C2 `U2020/01/cef-c2.png`. Mariusz gave the C1 file for C2, so C2 is a guess. If that file doesn't exist, the `onerror` fallback shows the text badge, and Mariusz sets C2 in Settings.

## Phase 0 — read-only inventory (stop and report)

1. Read `includes/class-tbtst-settings.php`, `class-tbtst-admin.php` (`settings_payload`), `class-tbtst-rest.php` (`settings`) and `assets/js/admin.js` (`renderSettings`, the submit handler). Confirm that `save()` rebuilds the option, and list where the two new keys have to be passed through.
2. The exact names of the site's categories for HBR, Lucy, How to say it 1 / 3, Entertain Yourself and Tests and Quizzes. Read them from `get_terms()` through the existing admin payload (Settings → Lesson categories shows them), or ask Mariusz for a screenshot of that list. Report any default above whose `cat_key` matches no category.
3. Confirm that `TBTD_URL` is defined in `aparatofan/translation-drill` (`translation-drill.php:19`) and that `assets/img/drill-icon.svg` ships in the deploy.
4. Confirm that the front data is built only in `TBTST_Shortcode::render()` and `table.js` (no other consumer of `data-rows`).
5. **Report and STOP.** Wait for Mariusz.

## Files

```
tbt-search-table.php                version 0.2.0
includes/class-tbtst-format.php     + initials(), + DEFAULT icon maps (or in Settings, see T1)
includes/class-tbtst-settings.php   + cat_icons, level_icons (defaults, get, save)
includes/class-tbtst-admin.php      settings_payload + icons; wp_enqueue_media on the screen
includes/class-tbtst-rest.php       settings route passes the icons through
includes/class-tbtst-shortcode.php  data-icons attribute; Link and Category headers
assets/js/table.js                  icons, tags scroller, Open menu, toast
assets/css/table.css                as the prototype
assets/js/admin.js                  Icons section in Settings
assets/css/admin.css                Icons section styles
tests/test-format.php               + initials()
CHANGELOG.md, CLAUDE.md, README.md
docs/SPEC-0.2.0.md                  this file (Mariusz adds it)
docs/prototypes/search-table-0.2.0.html   (Mariusz adds it)
```

## Task 1 — Settings: icons (`class-tbtst-settings.php`)

- `const DEFAULT_CAT_ICONS` (name → URL, as in the table above, without Drill) and `const DEFAULT_LEVEL_ICONS`.
- `get()` adds `cat_icons` (keys run through `cat_key`) and `level_icons`. When nothing is stored, it uses the defaults, plus Drill's URL from `TBTD_URL` when that is defined.
- `save()` writes both keys, as described under Icons > Storage.
- `TBTST_Settings::cat_icon( $name ): string` and `level_icon( $level ): string`: look up the URL, or `''`.

## Task 2 — Pure helper (`class-tbtst-format.php`)

`initials( $name )`: trims and collapses spaces, then applies the rule in Decisions. Uses `mb_` functions, so *Ćwiczenia ustne* → **ĆU**. `''` → `''`. Tested in Task 7.

## Task 3 — Front data (`class-tbtst-shortcode.php`)

- Rows keep their current shape (`data-rows` is unchanged).
- New attribute `data-icons` (same `json()` + `esc_attr`): `{"c": {"<category name as shown>": "<url>", …}, "l": {"A1": "<url>", …}}`. Only categories that appear in the visible rows, and only non-empty URLs. Initials are worked out in JS (the same rule as `initials()`), so they aren't sent.
- Headers: Category and Level are centred. Fixed widths as in the prototype: Category 110 px, Level 90 px, Link 120 px, Title 32%. The table uses `table-layout: fixed`, so the Tags column takes the rest and never pushes the table wider.

## Task 4 — Front script and styles (`table.js`, `table.css`)

As in Decisions and the prototype. Also:

- Icons are `<img src alt="" width height loading="lazy" decoding="async">` inside a wrapper that carries `role="img"`, `aria-label` and `title`. URLs come from `data-icons` and are set through `img.src`, never through HTML strings. On `error` the wrapper swaps in the initials badge (category) or the text badge (level).
- Tags scroller: buttons are `<button type="button">` with `aria-label` "More tags" / "Earlier tags". `sync()` runs after each render, on the scroller's `scroll` (a capture listener on the tbody), and from one `ResizeObserver` on the table.
- The menu and the toast are created once per `.tbtst` root and appended to `document.body` (so the table's `overflow` never clips them), with classes `tbtst-menu` and `tbtst-toast`. The menu is positioned with `position: fixed` from `getBoundingClientRect()`. It uses `role="menu"` / `role="menuitem"`.
- Every value stays text (`textContent`), as in 0.1.x.
- The `.tbtst-cat-tool` italic text style is no longer used in the Category cell. Remove it if nothing else uses it.
- Phone stacking below 600 px: the Category and Level cells left-align their icon (no auto margins), and rows aren't forced to 84 px.

## Task 5 — Admin: Icons section (`admin.js`, `admin.css`, `class-tbtst-admin.php`, `class-tbtst-rest.php`)

- `class-tbtst-admin.php`: call `wp_enqueue_media()` on the Search Table screen only. `settings_payload()` adds `cat_icons` as a list `[{name, url}]` in dropdown order (from `TBTST_Rows::categories()`, URL found by `cat_key`) and `level_icons` as `{A1: url, …}`.
- `admin.js` → `renderSettings()`: an **Icons** heading, then two `form-table`s as described under Icons. The preview updates as the URL changes, and an `error` on the preview image shows the initials. **Choose…** uses one `wp.media` frame (`library: { type: 'image' }`, single choice). SVGs that are already in the Media Library show up there; nothing about uploading SVGs changes.
- Submit sends `cat_icons` as `{name: url}` (the server re-keys by `cat_key`) and `level_icons`.
- REST `POST /settings`: passes both through to `save()`.
- Saving flushes the cache, as now.

## Task 6 — Version and docs

`TBTST_VERSION` → `0.2.0` (header and constant). CHANGELOG entry. CLAUDE.md: current release → `docs/SPEC-0.2.0.md`, and note the two new option keys. README: the Icons settings.

## Task 7 — Tests (`tests/test-format.php`)

`initials`: *Matching Game* → MG, *Business English* → BE, *Test* → TE, *How to say it 1* → HT, `  english   grammar ` → EG, *Ćwiczenia ustne* → ĆU, `''` → `''`, and (amended) *Quote and question* → QQ, *Travel and nature* → TN, *The arts* → AR.

## Validation

```bash
for f in tbt-search-table.php includes/*.php; do php -l "$f"; done
node --check assets/js/table.js && node --check assets/js/admin.js
php tests/test-format.php
```

## Manual steps for Mariusz

1. Merge, and let the workflow deploy.
2. **Search Table → Settings → Icons:** check the previews. Pick icons for English grammar, Learn from TED, Business English, Matching Game and Test when you have them, and check C2. Press **Save settings**.
3. Purge LiteSpeed's cache.

## Acceptance checklist (live)

- [ ] VIP page: categories show as icons, with the name on hover; Matching Game and Test show MG / TE.
- [ ] Levels show as icons, with "CEF B2" on hover. A level with a broken image shows the text badge.
- [ ] Every row is the same height. A long title stops at 2 lines with "…", and the full title shows on hover.
- [ ] Tags stay on one line. ▶ appears only when there are more tags; clicking it scrolls, then ◀ appears. Clicking a tag still filters.
- [ ] OPEN shows Open link / Copy link. Open link to a lesson uses the same tab, and a Multidecker link opens a new tab. Copy link shows "Link copied", and pasting gives the right URL.
- [ ] The menu closes on an outside click, `Esc` and page scroll. Only one menu is open at a time.
- [ ] Settings → Icons: a new icon picked with **Choose…** shows on the VIP page after Save. **Clear** brings back the initials. Saving other settings doesn't lose the icons.
- [ ] Category and Level filters, sorting, Search everything and paging all work as before.
- [ ] PHP error log and browser console: nothing new from `tbt-search-table`.

## Out of scope

- Icons in the admin **All rows** list and in the filter dropdowns.
- Uploading icons to the Media Library (Mariusz does that in WordPress as usual).
