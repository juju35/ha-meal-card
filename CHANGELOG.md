# Changelog

## 1.4.5 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

## 1.4.4 - 2026-12-30

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.4.3 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.4.2 - 2026-12-27

### Performance
- The card is no longer written again when an update changes nothing it shows, such as a sensor's last decimals.

## 1.4.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.

## 1.4.0 - 2026-12-22

### Features
- The illustrated header is redrawn as a kitchen, day and night: a brick wall, a window, a shelf of jars, the worktop and the hood over the hob.
- While a dinner is planned, the pot steams on the hob beside the vegetables; otherwise the hob is empty and a card asks what to cook.
- The picture fades in right of the text, whatever the length of the title and the width of the card.

## 1.3.3 - 2026-12-13

### Fixes
- Mini card: `illustration: false` now applies to the collapsed view too. Only the expanded view honoured it: the collapsed card kept the illustrated header. It now shows the plain compact header — the meal badge, the title, the status and the meal and shopping chips — and the zoom button works as before. A chip with no entity to open no longer reacts to a tap.

## 1.3.2 - 2026-12-10

### Fixes
- Translations: a card built before its language file had loaded, and not yet on the page (the masonry view adds its cards one by one, a cached view keeps them detached, the iOS app's cold start), stayed in English. Every card given a config is now redrawn once the file is in, attached or not. A file that fails to load is fetched again after 1, 2, 4, 8 then 16 s, and the language picked in Home Assistant is fetched at once along with the page's.
- Editing popup buttons follow the ha-* charter: outlined on a see-through face (the round back / close buttons were filled), Save with an accent outline and accent text, Clear the same in red, 18 px radius, 13 px medium text; hover with a light accent face and outline.

## 1.3.1 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a fraction of a pixel kept the old placement, the title cut beside the pill.
- Status pill: a title or a label cut by less than a pixel is now seen — their whole widths are measured from their text (fractional), not from the whole-pixel scroll and client widths.

## 1.3.0 - 2026-12-05

### Features
- **Today's lunch until lunchtime**: until the new `lunch_until` option (`14:00` by default), today's lunch is the meal in big, with tonight's dinner on a line under it and in the subtitle, and on the mini card's chip; after it, tonight's dinner as before. Without a dinner tonight, the subtitle gives tomorrow's meal. The option is in the visual editor.
- **Lunch and dinner in the week**: when a lunch is planned in the days shown, each day of the week has a lunch plate above its dinner plate (a day with only a breakfast or a side shows it in the dinner's place); one plate a day otherwise.

### Fixes
- **Recipe photos (Mealie)**: a recipe whose picture Mealie stores without an image key (e.g. recipes imported or migrated into Mealie) now shows its photo too; it is loaded without the cache buster, and a recipe with no picture at all still keeps the drawn plate.
- **Recipe photos**: a photo that fails to load is not asked again at each render; the drawn plate stays until the page is reloaded.

## 1.2.0 - 2026-12-05

### Features
- **Recipe photos (Mealie)**: with the new `mealie_url` option (the address where the browser reaches Mealie), the recipe's own photo sits in the plate — tonight's dinner, today's lunch, each day of the week, the recipes of the editing popup and a thumbnail on the mini card's chip. A note-only meal, a recipe without a picture or a photo that cannot load keep the drawn plate; `recipe_images: false` turns the photos off. Both options are in the visual editor (#18).

## 1.1.2 - 2026-11-27

### Fixes
- Tiles have the 10 px corner radius shared by the ha-* cards.

## 1.1.1 - 2026-11-26

### Fixes
- Meal plans written by Bonap (a Mealie front-end): a note-only meal shows its note (it was hidden); with a starter or a dessert planned in the same slot, the card shows and edits the main course, not the first entry; a meal changed from the card keeps Bonap's servings, course and guests markers.
- *Leftovers* plans the main course before again (the same recipe, as Bonap counts leftovers), a note only for a note-only meal.

## 1.1.0 - 2026-11-26

### Features
- Edit the meal plan from the card, with Mealie: a tap on a day of the week opens a popup at the top of the card with its meals; a meal opens the recipe search (`mealie.get_recipes`), and *Save* plans the recipe picked, or the text typed as a note (`mealie.set_mealplan`, or `mealie.update_mealplan` on a slot already planned). *Leftovers* plans a note of the meal before, *Random* a random recipe (`mealie.set_random_mealplan`), *Clear* empties the slot (`mealie.delete_mealplan`). New option `edit` (default `true`) to keep the card read only. In the 22 languages.

## 1.0.3 - 2026-11-24

### Maintenance
- The card source is split into ES modules: `src/shared/` (entry `src/shared/index.js`), cut at its sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single file and per-language files as before; the tests evaluate that bundle.

## 1.0.2 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 1.0.1 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 1.0.0 - 2026-11-22

### Features
- First release: `meal-card` and `meal-mini-card`. Tonight's dinner in big with its plate, time and servings, today's lunch, the week day by day as plates (today marked, the past faded), and the shopping list to tick off, by aisle when its items carry one; an illustrated kitchen header whose pot steams while a dinner is planned. Mealie (its meal plan action and calendars), Cookidoo and any calendar, Grocy's meal plan sensor, and any to-do list for the shopping (Mealie, Bring!, OurGroceries, KitchenOwl, Grocy, Cookidoo).
