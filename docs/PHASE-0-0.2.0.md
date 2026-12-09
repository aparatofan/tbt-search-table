# TBT Search Table 0.2.0: Phase 0 report

Status: **done; answered by Mariusz on 9 Dec 2026, and 0.2.0 is built on it.**

## 1. Settings: where the two new keys have to go

`TBTST_Settings::save()` **does rebuild the option from scratch**: it builds `$data` from the five known keys only and calls `update_option()`. Any key it doesn't write (such as `cat_icons` / `level_icons`) would be lost on the next save. The spec's rule (write both keys, from the request or else from the stored value) is needed.

The settings pass through these places, and each one lists its keys by name, so each needs the two new keys:

| # | Where | What changes |
|---|---|---|
| a | `TBTST_Settings::get()` | add `cat_icons` (keyed by `cat_key`) and `level_icons`, with defaults when the option has no such key |
| b | `TBTST_Settings::save()` | write both keys; keep the stored value when the request doesn't send them |
| c | `TBTST_Rest::settings()` (`class-tbtst-rest.php:290`) | builds the array for `save()` from five named params; add `cat_icons`, `level_icons`, and pass `null` when they're absent so (b) keeps the stored value |
| d | `TBTST_Admin::settings_payload()` (`class-tbtst-admin.php:216`) | add `cat_icons` as `[{name, url}]` in dropdown order and `level_icons` as `{A1: url, …}`. The REST response reuses this payload, so the screen re-renders with saved values |
| e | `admin.js` `renderSettings()` (line 776) | the Icons section |
| f | `admin.js` submit handler (line 848) | `body` lists five keys by name; add `cat_icons` `{name: url}` and `level_icons` |
| g | `TBTST_Admin::assets()` | `wp_enqueue_media()` (already limited to the Search Table screen) |

Other readers of `TBTST_Settings::get()` (`Sources`, `Import`, `Rows::extras()`) read single keys, so the new keys don't affect them. `save()` has one caller: the REST route.

## 2. Category names on the site

Read from the site's public category list (`/wp-json/wp/v2/categories`, all 40 categories) and compared by `cat_key`.

| Default in the spec | Site category | Match |
|---|---|---|
| HBR | **HBR** (id 1935, under LEARNING ENGLISH, 1 post) | yes |
| Lucy | **Lucy** (id 1738, top level, 31 posts) | yes |
| Entertain Yourself | **Entertain Yourself** (id 524) | yes |
| Tests and Quizzes | **Tests and Quizzes** (id 525) | yes |
| How to say it 1 | none | **no** |
| How to say it 3 | none | **no** |

All other defaults (Learn more words, Talking Picture, Health and fitness, What do you think, Surprise me, Culture, Wise quotes, Everyday English, Science stuff, Personal productivity, How to learn, The arts, Travel and nature, Better writer, Man and Society, Better communicator) match a site category. Multidecker, Swipe and Drill are tools; Mind-maps and Language Games are extra categories.

**Unmatched:** *How to say it 1* and *How to say it 3*. The site has no category with those names (it isn't in 0.1.x's `DEFAULT_LESSON_CATEGORIES` match either). The icon `2026/08/tbt_htsi_Asset-5150.png` would never show. **Question:** what is the category for that series called, or should these two defaults be kept in case the categories are added later? (Keeping them is harmless.)

Other things noticed:

- **Quote and question** exists twice (id 1700 under GENERAL INTEREST, 2 posts; id 1726 top level, 0 posts). Same `cat_key`, so one icon will serve both. It has no default, so it would show **QA** (*Quote* + *and*). **Question:** should the initials rule skip *and* / *&*, giving **QQ**? The spec's rule as written gives QA.
- **HBR** and **Lucy** aren't in 0.1.x's default *Lesson categories*. If they aren't ticked in Settings on the live site, their posts don't reach the table and their icons never show. Worth a look in Settings → Lesson categories.
- **Learn from TED** exists with 0 posts; English grammar and Business English exist as the spec says (initials EG, BE).

## 3. Drill's icon

- `TBTD_URL` is defined in `aparatofan/translation-drill`, `translation-drill.php:19`: `define( 'TBTD_URL', plugin_dir_url( __FILE__ ) );` (1.11.0, `main`).
- `assets/img/drill-icon.svg` is in the repo, and the deploy workflow's `exclude` list (`.git*`, `node_modules`, `*.md`, `.github/**`, `tests/**`) doesn't exclude it, so it ships.

`TBTD_URL` is defined when Drill loads. This plugin reads it inside `TBTST_Settings::get()`, which runs after `plugins_loaded`, so load order doesn't matter.

## 4. Consumers of the front data

- `data-rows` is written only in `TBTST_Shortcode::render()` (`class-tbtst-shortcode.php:66`) and read only in `assets/js/table.js` (lines 45 and 324). Nothing else reads it.
- `.tbtst-cat-tool` is used only by `table.js:158` and `table.css:214`, so it can be removed in 0.2.0, as Task 4 says.

## Answers (9 Dec 2026)

1. *How to say it 1 / 3*: keep both defaults. Mariusz sets the right icon in Settings → Icons once the category is known. Icons stored for a name that isn't a category now are kept when Settings are saved, so these defaults survive.
2. Initials skip *and*, *&*, *the* and *of* (any case) unless nothing is left: *Quote and question* → **QQ**, *Travel and nature* → **TN**, *The arts* → **AR**.
3. HBR and Lucy are already ticked in Settings → Lesson categories on the live site. The defaults stay as they are.
