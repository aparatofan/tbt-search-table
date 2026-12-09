# Changelog

## 0.2.0 — 9 Dec 2026

Icons, one-line tags and an Open / Copy link menu in the VIP table (`docs/SPEC-0.2.0.md`, look: `docs/prototypes/search-table-0.2.0.html`). No schema change.

- **Category icons.** The Category column shows the category's icon (48 px) with its name on hover. With no icon, or if the image fails to load, a round **initials** badge shows instead: *Matching Game* → MG, *Test* → TE. The words *and*, *&*, *the* and *of* are skipped, so *Quote and question* → QQ.
- **Level icons.** The Level column shows the level's icon (44 px), with "CEF B2" on hover. With no icon, or a broken one, it shows the old text badge.
- **Tags on one line.** Tags scroll sideways. A ▶ button appears when there are more, and ◀ once scrolled; each click moves 70% of the width. Clicking a tag still filters.
- **Same-height rows.** Every row is 84 px. Titles stop after two lines with "…", and the full title shows on hover. The table uses fixed column widths, so long tags never widen it.
- **OPEN ▾ menu.** Open link (same tab on this site, a new tab elsewhere, as before) and Copy link, with a "Link copied" toast. It closes on an outside click, `Esc` and page scroll; ↑ / ↓ move between the items.
- **Settings → Icons.** One row per category (in dropdown order) and per level, with a preview, a URL field, **Choose…** (Media Library) and **Clear**. Stored in `tbtst_settings` as `cat_icons` and `level_icons`. Saving other settings keeps the icons. Icons for names that aren't a category yet (*How to say it 1 / 3*) are kept too.

## 0.1.1 — 25 Nov 2026

Fix: table 185 links to lessons whose address changed (`docs/SPEC-0.1.1.md`).

- **Old addresses are now recognised.** The import finds the post a link to this site points to in this order, without any HTTP request:
  1. `?p=` / `?page_id=`
  2. `url_to_postid()`
  3. the slug as a post or page
  4. the newest published post that used that slug before (`_wp_old_slug`, the same lookup as WordPress's old-slug redirect)

  A lesson reached through an old address, such as `/we-should-all-grow-fat-and-be-happy/`, is now **covered**, not "no longer exists".
- **A draft doesn't hide a published lesson.** If a draft took the address and a published lesson used it before, the published lesson wins.
- **Reason lines.** A link to a published post that isn't in the table stays in *Links to this site*, ticked, with a grey line saying why:
  - its category isn't in Lesson categories
  - it is in the Never list
  - it is a page, not a post

  The current address is shown under the old one.
- **"No longer exists"** now means nothing was found, or the post isn't published. For a draft, private, scheduled or trashed post, a second line says which. These rows start unticked.
- **Select all** in a group no longer ticks "no longer exists" rows. They can still be ticked one by one. Before, the group checkbox looked unticked while a group was partly ticked, so one click ticked every row, including those.
- **Duplicates.** An old and a new address of the same post count as one link.

## 0.1.0 — 25 Nov 2026

First release (`docs/SPEC-0.1.0.md`).
