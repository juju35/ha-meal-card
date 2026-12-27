/**
 * meal-card / meal-mini-card: the week's meal plan and the shopping list. Tonight's dinner first, today's lunch, the
 * week day by day as plates, and the shopping list to tick off.
 * https://github.com/juju35/ha-meal-card
 */

// The badge's icon of each state (its colour is the stylesheet's).
const ML_ICONS = { planned: "mdi:silverware-fork-knife", unplanned: "mdi:silverware-fork-knife", empty: "mdi:silverware-fork-knife" };
// One loop of the banner's animation (s): the steam rises from the pot while a dinner is planned.
const ML_LOOP = 3;
// How often the meal plan and the shopping list are fetched again (ms), and at each new day.
const ML_REFRESH = 10 * 60 * 1000;
// A shopping item ticked off shows as such at once, until the list reports it (or for this long); back as it was
// when the action fails.
const ML_OPTIMISTIC = 8000;
// The colours a plate's food is drawn with, picked from the dish's name.
// How long the recipe search waits after the last key (ms), and how many recipes it shows.
const ML_SEARCH_WAIT = 300;
const ML_SEARCH_LIMIT = 6;
const ML_FOOD = ["#f59f00", "#e8590c", "#7cb87a", "#ffd43b", "#e03131", "#ffa94d", "#c2410c", "#74c0fc", "#a9e34b", "#f783ac"];

// A plate with the recipe's photo in it (#18), round in the plate's well; the drawn plate when there is no photo, or
// when the photo cannot load (mlBindPhotos takes the picture away).
const mlDish = (name, size, url) =>
  url ? `<span class="dish-pic">${mlPlate(name, size)}<img class="pic" src="${rcEsc(url)}" alt="" loading="lazy" decoding="async"></span>` : mlPlate(name, size);

// A plate seen from above, its food in colours picked from the dish's name (the same dish, the same plate); an empty
// day is a dashed circle.
const mlPlate = (name, size) => {
  if (!name)
    return `<svg class="plate" width="${size}" height="${size}" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="25" fill="none" stroke="var(--ml-line)" stroke-width="2" stroke-dasharray="4 4"/></svg>`;
  let h = 0;
  for (const c of String(name)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const col = (k) => ML_FOOD[(h >>> (k * 3)) % ML_FOOD.length];
  return `<svg class="plate" width="${size}" height="${size}" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27" fill="var(--ml-plate)" stroke="var(--ml-line)" stroke-width="2"/><circle cx="28" cy="28" r="19" fill="var(--ml-plate-in)"/><circle cx="23" cy="25" r="8" fill="${col(0)}"/><circle cx="33" cy="31" r="7" fill="${col(1)}"/><circle cx="31" cy="21" r="3.5" fill="${col(2)}"/><circle cx="22" cy="34" r="3" fill="${col(3)}"/></svg>`;
};

// ── Banner ───────────────────────────────────────────────────────────────────
// The illustrated header's scene: a kitchen, 230 × 80 (x 200 to 430), drawn from the banner's right edge and fading in
// after the text. A brick wall, a window, a shelf of jars, the worktop and the hood over the hob. While a dinner is
// planned, the pot steams on the hob beside the vegetables; else the hob is empty and a card asks what to cook. By night
// (the dark theme), darker, the hood's lamp on. No ids, so that two cards on a page never share one.
const mlScene = ({ night, cooking, animate }) => {
  const k = (day, dark) => (night ? dark : day);
  const steam = cooking
    ? [364, 371, 378]
        .map((x, i) => {
          const at = `dur="${ML_LOOP}s" begin="${(-i * ML_LOOP) / 3}s" repeatCount="indefinite"`;
          const rise = animate ? `<animateTransform attributeName="transform" type="translate" values="0 3;0 -5" ${at}/><animate attributeName="opacity" values="0;.9;0" ${at}/>` : "";
          return `<path class="steam" d="M${x} 32q-3 -4 0 -7t0 -7" stroke="${k("#fff", "#b9c3d2")}" stroke-width="1.7" stroke-linecap="round" fill="none" opacity=".85">${rise}</path>`;
        })
        .join("")
    : "";
  return `<path d="M200 0.4H430M204.5 0v8M222.5 0v8M240.5 0v8M258.5 0v8M276.5 0v8M294.5 0v8M312.5 0v8M330.5 0v8M348.5 0v8M366.5 0v8M384.5 0v8M402.5 0v8M420.5 0v8M200 8.4H430M213.5 8v8M231.5 8v8M249.5 8v8M267.5 8v8M285.5 8v8M303.5 8v8M321.5 8v8M339.5 8v8M357.5 8v8M375.5 8v8M393.5 8v8M411.5 8v8M429.5 8v8M200 16.4H430M204.5 16v8M222.5 16v8M240.5 16v8M258.5 16v8M276.5 16v8M294.5 16v8M312.5 16v8M330.5 16v8M348.5 16v8M366.5 16v8M384.5 16v8M402.5 16v8M420.5 16v8M200 24.4H430M213.5 24v8M231.5 24v8M249.5 24v8M267.5 24v8M285.5 24v8M303.5 24v8M321.5 24v8M339.5 24v8M357.5 24v8M375.5 24v8M393.5 24v8M411.5 24v8M429.5 24v8M200 32.4H430M204.5 32v8M222.5 32v8M240.5 32v8M258.5 32v8M276.5 32v8M294.5 32v8M312.5 32v8M330.5 32v8M348.5 32v8M366.5 32v8M384.5 32v8M402.5 32v8M420.5 32v8M200 40.4H430M213.5 40v8M231.5 40v8M249.5 40v8M267.5 40v8M285.5 40v8M303.5 40v8M321.5 40v8M339.5 40v8M357.5 40v8M375.5 40v8M393.5 40v8M411.5 40v8M429.5 40v8M200 48.4H430M204.5 48v8M222.5 48v8M240.5 48v8M258.5 48v8M276.5 48v8M294.5 48v8M312.5 48v8M330.5 48v8M348.5 48v8M366.5 48v8M384.5 48v8M402.5 48v8M420.5 48v8M200 56.4H430M213.5 56v8M231.5 56v8M249.5 56v8M267.5 56v8M285.5 56v8M303.5 56v8M321.5 56v8M339.5 56v8M357.5 56v8M375.5 56v8M393.5 56v8M411.5 56v8M429.5 56v8M200 64.4H430M204.5 64v8M222.5 64v8M240.5 64v8M258.5 64v8M276.5 64v8M294.5 64v8M312.5 64v8M330.5 64v8M348.5 64v8M366.5 64v8M384.5 64v8M402.5 64v8M420.5 64v8M200 72.4H430M213.5 72v8M231.5 72v8M249.5 72v8M267.5 72v8M285.5 72v8M303.5 72v8M321.5 72v8M339.5 72v8M357.5 72v8M375.5 72v8M393.5 72v8M411.5 72v8M429.5 72v8" stroke="${k("#fff8ef", "#2b221e")}" stroke-width=".8" fill="none"/>
    <rect x="233.5" y="11.5" width="33" height="31" rx="1.5" fill="${k("#fff", "#8b95a6")}"/>
    <rect x="236" y="14" width="28" height="26" fill="${k("#b7dff8", "#1f3255")}"/>
    <svg x="236" y="14" width="28" height="26" viewBox="236 14 28 26">${night ? `<circle cx="255.6" cy="21.28" r="9.6" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="255.6" cy="21.28" r="3.2" fill="#f1ecd2"/><g fill="#d6cfae" opacity=".8"><circle cx="253.6" cy="19.78" r="0.77"/><circle cx="257.8" cy="22.68" r="0.96"/><circle cx="255" cy="24.68" r="0.48"/></g>` : `<circle cx="256.16" cy="21.8" r="10.8" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="256.16" cy="21.8" r="3.6" fill="#ffb400"/>`}<g transform="translate(244.4 24.92) scale(0.32)"><g fill="${k("#e7f0f9", "#485c7e")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="${k("1", "0.22")}"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${k("#b7cfe6", "#2c3c5b")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g><path d="M236 35.32q8.4 -4.68 16.8 -1.3t14 0V40H236Z" fill="${k("#8ccb6d", "#1f4a3a")}"/></svg>
    <path d="M250 14V40M236 27H264" stroke="${k("#fff", "#8b95a6")}" stroke-width="1.7"/>
    <rect x="231.5" y="42" width="37" height="2.4" rx="1" fill="${k("#e6e9ee", "#717b8c")}"/>
    <rect x="224" y="60" width="206" height="20" fill="${k("#f7f3ee", "#46536a")}"/>
    <rect x="222" y="57" width="210" height="4" rx="1" fill="${k("#c99a68", "#7a5a40")}"/>
    <path d="M224 61h206v3h-206Z" fill="#000" opacity=".1"/>
    <path d="M276 61v19M328 61v19M382 61v19" stroke="#000" opacity=".13"/>
    <path d="M262 66h8M314 66h8M368 66h8M416 66h8" stroke="${k("#8b98a8", "#a4afbb")}" stroke-width="1.7" stroke-linecap="round"/>
    <rect x="276" y="30" width="56" height="3" rx="1" fill="${k("#b98250", "#7a5a40")}"/>
    <path d="M281 33v4M327 33v4" stroke="#8b98a8"/>
    <rect x="280" y="19" width="8" height="11" rx="1.5" fill="#fff" opacity=".85"/>
    <rect x="280" y="22.5" width="8" height="7.5" rx="1.5" fill="#e2574c"/>
    <rect x="279.5" y="16.5" width="9" height="3" rx="1" fill="#6b4d35"/>
    <rect x="291" y="19" width="8" height="11" rx="1.5" fill="#fff" opacity=".85"/>
    <rect x="291" y="22.5" width="8" height="7.5" rx="1.5" fill="#f2b03d"/>
    <rect x="290.5" y="16.5" width="9" height="3" rx="1" fill="#6b4d35"/>
    <rect x="302" y="19" width="8" height="11" rx="1.5" fill="#fff" opacity=".85"/>
    <rect x="302" y="22.5" width="8" height="7.5" rx="1.5" fill="#6bb04f"/>
    <rect x="301.5" y="16.5" width="9" height="3" rx="1" fill="#6b4d35"/>
    <rect x="313" y="19" width="8" height="11" rx="1.5" fill="#fff" opacity=".85"/>
    <rect x="313" y="22.5" width="8" height="7.5" rx="1.5" fill="#a9673a"/>
    <rect x="312.5" y="16.5" width="9" height="3" rx="1" fill="#6b4d35"/>
    <g transform="translate(326 30)"><path d="M-2 0q-3 -8 -4 -10M-1 0q0 -7 0 -11M0 0q3 -6 5 -9" stroke="#4aa564" stroke-width="1.7"/></g>
    <path d="M352 0h42v10l9 9h-60l9 -9Z" fill="${k("#cfd7de", "#76828f")}"/>
    <path d="M343 19h60v3h-60Z" fill="${k("#a9b5c1", "#5a6674")}"/>
    <path d="M347 22h52l9 34h-70Z" fill="#fff2b8" opacity="${k("0.28", "0.14")}"/>
    <rect x="346" y="55" width="54" height="2.6" rx="1" fill="#20262e"/>
    ${
      cooking
        ? `<path d="M356 53.5h30M356 53.5q3 -3 6 0q3 -3 6 0q3 -3 6 0q3 -3 6 0q3 -3 6 0" stroke="#2f9bff" stroke-width="1" fill="none"/>
          <path d="M354 38h34v10q0 5 -5 5h-24q-5 0 -5 -5Z" fill="${k("#e2503c", "#a63a2c")}"/>
          <path d="M354 38h9v15h-4q-5 0 -5 -5Z" fill="#fff" opacity=".2"/>
          <rect x="351.5" y="35" width="39" height="4" rx="1.8" fill="${k("#c23d2b", "#8a2d22")}"/>
          <path d="M349 43h5M388 43h5" stroke="#8a2d22" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M284 57h42" stroke="${k("#d9a066", "#8a5f3a")}" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M288 54.5q7 -5 17 -1.5q-9 4 -17 1.5Z" fill="#ff8a2b"/>
          <path d="M288 54q-4 -4 -6 -3M288 54q-5 -1 -6 1" stroke="#4aa564" stroke-width="1.5"/>
          <circle cx="312" cy="51.5" r="4" fill="#ef4b3a"/>
          <path d="M310 48l2 1.5l2 -1.5" stroke="#3f9a3c" stroke-width="1.2" fill="none"/>
          <circle cx="320" cy="52.5" r="3" fill="#8b5fbf"/>`
        : `<rect x="290" y="38" width="24" height="17" fill="#fff" rx="1.5" stroke="#c3ccd6" transform="rotate(-3 302 46)"/>
          <text x="302" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#8b98a8">?</text>
          <path d="M330 49h9v5q0 3 -3 3h-3q-3 0 -3 -3Z" fill="#4f86c6"/>
          <path d="M339 50.5q3.5 0 0 4" stroke="#4f86c6" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    }
    ${steam}
    <g transform="translate(412 57) scale(0.75)"><path d="M0 -10Q-9 -16 -10 -27Q-1 -22 0 -10M0 -10Q9 -15 11 -25Q2 -21 0 -10M0 -10Q-3 -22 1 -33Q5 -22 0 -10M0 -10Q-10 -10 -14 -17Q-5 -18 0 -10M0 -10Q9 -9 14 -15Q6 -17 0 -10" fill="${k("#4aa564", "#2f7a4e")}"/><path d="M0 -10Q-5 -18 -9 -25M0 -10Q5 -17 10 -24M0 -10Q0 -22 1 -31" stroke="${k("#2f8048", "#235e3b")}" stroke-width=".8" fill="none"/><path d="M-7 -11H7L5 0H-5Z" fill="${k("#d0744a", "#8a4a2c")}"/><rect x="-8" y="-13" width="16" height="3.2" rx="1" fill="${k("#e08a5e", "#9b5635")}"/></g>`;
};

// The picture fades in right of the header's text, whatever its length and the card's width: --sf0 and --sf1 are where
// the fade starts and ends in the picture. `limit`: the share of the picture the text may cover at most.
const fitScene = (root, text, limit) => {
  const banner = root?.querySelector?.(".banner");
  const box = banner?.querySelector?.(".room")?.getBoundingClientRect?.();
  if (!box?.width || !banner.style?.setProperty) return;
  let end = 0;
  for (const n of banner.querySelectorAll(text)) {
    const range = document.createRange();
    range.selectNodeContents(n);
    end = Math.max(end, Math.min(n.getBoundingClientRect().right, range.getBoundingClientRect().right));
  }
  const from = Math.round(Math.min(Math.max(end - box.left - 4, 0), box.width * limit));
  banner.style.setProperty("--sf0", `${from}px`);
  banner.style.setProperty("--sf1", `${from + Math.round(box.width * 0.15)}px`);
};

// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle (clamped to one line). When the label is still cut there, or the text
// block leaves the banner or runs over its ground strip, the pill keeps its dot alone, on the title row (its label
// stays in title and aria-label). A card of 200 px or less shows the dot alone anyway (CSS), beside the title.
// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
const mlTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
const mlPlacePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute("data-wrap");
  head.removeAttribute("data-dot");
  const pill = row.querySelector(":scope > .bpill, :scope > .pill");
  const text = pill?.querySelector(".bpt, .pt");
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector(".title");
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? mlTextWidth(name) + gap : 0;
  if (title + pill.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute("data-wrap", "");
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (mlTextWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute("data-wrap");
    head.setAttribute("data-dot", "");
  }
};

const ML_SVG = {
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  people: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2A4.5 4.5 0 0 1 21 19"/>',
  cart: '<path d="M3 4h2l2.4 10.2a1.5 1.5 0 0 0 1.5 1.1h8.2a1.5 1.5 0 0 0 1.4-1l1.9-6.3H6.2"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
  off: '<circle cx="12" cy="12" r="8.5"/>',
  pen: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  left: '<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/>',
  on: '<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="M8 12.4l2.7 2.6L16.2 9.5" stroke="var(--ml-check)"/>',
};
const mlIcon = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

// ── Card ─────────────────────────────────────────────────────────────────────
class MealCard extends RcCard {
  static tag = "meal-card";
  static i18n = ML_I18N;
  static defaults = { edit: true, illustration: true, illustration_theme: "auto", show_subtitle: true, show_week: true, show_shopping: true, animations: true, days: "week", shopping_limit: 8, recipe_images: true, lunch_until: "14:00" };

  // The meal plans and the shopping list of the home.
  static getStubConfig() {
    return {};
  }

  getCardSize() {
    return 7;
  }

  connectedCallback() {
    super.connectedCallback?.();
    this._timer ??= setInterval(() => this._fetch(), ML_REFRESH);
    // A new width: the status pill is fitted again (in the next frame, and only for a new width).
    if (typeof ResizeObserver !== "function") return;
    this._resize ??= new ResizeObserver((entries) => {
      // The exact width: a CSS breakpoint crossed by a fraction of a pixel changes the header too.
      const w = entries.at(-1).contentRect.width;
      if (w === this._fitWidth) return;
      this._fitWidth = w;
      cancelAnimationFrame(this._fitFrame);
      this._fitFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    clearInterval(this._timer);
    this._timer = undefined;
    // Leaving the page closes the editing popup, nothing saved.
    this._edit = null;
    clearTimeout(this._searchTimer);
    this._resize?.disconnect();
    this._fitWidth = undefined;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
  }

  // The meal plan sources: `meal_plan` (one entity or a list), else the home's Mealie, Cookidoo and Grocy ones.
  _plans() {
    const p = this._config.meal_plan;
    if (p) return (Array.isArray(p) ? p : [p]).filter(Boolean);
    const h = this._hass;
    return rcMemo((this._memo ||= {}), "plans", [h.entities], () => mlPlans(h));
  }

  _shoppingId() {
    const h = this._hass;
    return this._config.shopping_list || rcMemo((this._memo ||= {}), "shop", [h.entities], () => mlShopping(h));
  }

  // The days shown: this week from Monday, or the next 7 days from today.
  _days(now) {
    const d = new Date(now);
    d.setHours(12, 0, 0, 0);
    if (this._config.days !== "next7") d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => {
      const x = new Date(d);
      x.setDate(d.getDate() + i);
      return x.getTime();
    });
  }

  // The meal plan and the shopping list from Home Assistant: Mealie's get_mealplan action (per Mealie entry), the
  // calendars' events (Mealie's are skipped once its action answered), the shopping list's items.
  async _fetch() {
    const h = this._hass;
    if (!h?.callWS) return;
    // A fetch asked for while one runs (a change saved meanwhile) runs again once it's done.
    if (this._busy) {
      this._again = true;
      return;
    }
    this._busy = true;
    this._again = false;
    const now = Date.now();
    try {
      const days = this._days(now);
      const start = new Date(days[0]);
      start.setHours(0, 0, 0, 0);
      const end = new Date(days[6]);
      end.setHours(23, 59, 59, 0);
      const meals = [];
      const plans = this._plans();
      let mealie = false;
      // Mealie's entries from its entities' devices (any user can read them; config_entries/get is admin only).
      const entries = mlMealieEntries(h, plans);
      const answers = await Promise.all(
        entries.map((entry) =>
          h
            .callWS({
              type: "call_service",
              domain: "mealie",
              service: "get_mealplan",
              service_data: { config_entry_id: entry, start_date: mlDay(start), end_date: mlDay(end) },
              return_response: true,
            })
            .catch(() => null),
        ),
      );
      answers.forEach((r, i) => {
        if (!r?.response) return;
        mealie = true;
        meals.push(...mlFromMealie(r.response, entries[i]));
      });
      const range = `start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`;
      const calendars = h.callApi ? plans.filter((x) => x.startsWith("calendar.") && !(mealie && h.entities?.[x]?.platform === "mealie")) : [];
      const shop = this._shoppingId();
      const [events, list] = await Promise.all([
        Promise.all(calendars.map((id) => h.callApi("GET", `calendars/${id}?${range}`).catch(() => null))),
        shop ? h.callWS({ type: "todo/item/list", entity_id: shop }).catch(() => null) : null,
      ]);
      events.forEach((evs, i) => {
        for (const ev of evs || []) {
          const m = mlFromEvent(ev, calendars[i]);
          if (m) meals.push(m);
        }
      });
      const items = list?.items || null;
      this._ws = { meals, items, shop, entries: mealie ? entries.filter((_, i) => answers[i]?.response) : [], day: mlDay(now), todo: mlListSig(h.states[shop]), at: now };
    } finally {
      this._busy = false;
    }
    if (this._again) return this._fetch();
    this._sig = null;
    this._render();
  }

  _dur(n) {
    if (n == null) return "";
    if (n < 60) return this._t("dur_min", { n });
    return n % 60 ? this._t("dur_hm", { h: Math.floor(n / 60), m: String(n % 60).padStart(2, "0") }) : this._t("dur_h", { h: n / 60 });
  }

  _weekday(t) {
    try {
      return mlIntl(Intl.DateTimeFormat, this._lang(), { weekday: "short" }).format(new Date(t));
    } catch {
      return new Date(t).toDateString().slice(0, 3);
    }
  }

  // The meal plan of the days shown, today's meals, and the shopping list.
  _collect() {
    const h = this._hass;
    const c = this._config;
    const now = Date.now();
    const ws = this._ws;
    const shop = this._shoppingId();
    // Fetched at first, every ML_REFRESH, at each new day, and when the shopping list changes (an item added, ticked,
    // renamed or moved to another aisle: its state or its last update).
    if (h.callWS && !this._busy && (!ws || ws.day !== mlDay(now) || ws.shop !== shop || ws.todo !== mlListSig(h.states[shop]))) this._fetch();
    const plans = this._plans();
    const meals = [...(ws?.meals || [])];
    for (const id of plans.filter((x) => x.startsWith("sensor."))) meals.push(...mlFromGrocy(h.states[id]));
    // The first meal of each type and day (a calendar repeating Mealie's is ignored), its main course first (Bonap may
    // plan a starter and a dessert in the same slot).
    const byDay = new Map();
    for (const m of meals) {
      const d = byDay.get(m.day) || {};
      if (!d[m.type] || (mlMain(m) && !mlMain(d[m.type]))) d[m.type] = m;
      byDay.set(m.day, d);
    }
    const today = mlDay(now);
    const tomorrow = mlDay(new Date(now).setDate(new Date(now).getDate() + 1));
    const t = byDay.get(today) || {};
    const next = byDay.get(tomorrow) || {};
    const days = this._days(now).map((d) => {
      const k = mlDay(d);
      const day = byDay.get(k) || {};
      return { t: d, key: k, today: k === today, past: k < today, main: day.dinner || day.lunch || day.breakfast || day.side || null, meals: ML_TYPES.map((type) => day[type]).filter(Boolean), slots: day };
    });
    const items = this._overlay(ws?.items || null, now);
    const open = items ? items.filter((i) => i.status !== "completed") : [];
    const done = items ? items.filter((i) => i.status === "completed") : [];
    const limit = Math.max(1, Number(c.shopping_limit) || 8);
    const shown = [...mlAisles(open), ...done].slice(0, limit);
    const any = plans.length > 0 || !!shop;
    // Nothing found at all is the empty state too (idle grey), with its own message.
    const state = !any || !(t.dinner || byDay.size) ? "empty" : t.dinner ? "planned" : "unplanned";
    // Before `lunch_until` (default 14:00), today's lunch is the meal in big; after it, tonight's dinner.
    const noon = now < mlAt(now, c.lunch_until, "14:00");
    return {
      none: !any,
      state,
      name: c.title || this._t("title"),
      tonight: t.dinner || null,
      lunch: t.lunch || null,
      noon,
      tomorrow: next.dinner || next.lunch || null,
      days,
      shop,
      items,
      open: open.length,
      shown,
      plan: plans[0] || null,
      entries: ws?.entries || [],
      all: meals,
      edit: c.edit !== false && !!ws?.entries?.length,
    };
  }

  // The shopping items with the ticks not reported yet by the list (for ML_OPTIMISTIC at most).
  _overlay(items, now) {
    const asked = this._asked;
    if (!items || !asked?.size) return items;
    for (const [uid, a] of asked) {
      const item = items.find((i) => i.uid === uid);
      if (!item || item.status === a.status || now - a.at > ML_OPTIMISTIC) asked.delete(uid);
    }
    return items.map((i) => (asked.has(i.uid) ? { ...i, status: asked.get(i.uid).status } : i));
  }

  _dark() {
    return !!this._hass.themes?.darkMode;
  }

  // The banner's night: forced by `illustration_theme`, else Home Assistant's dark theme alone.
  _night() {
    const theme = this._config.illustration_theme;
    if (theme === "night" || theme === "day") return theme === "night";
    return this._dark();
  }

  _animate() {
    if (this._config.animations === false) return false;
    try {
      return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  }

  // The illustrated header: the badge, the title and `sub` on the kitchen wall at the left, the kitchen corner at the
  // right, a 10 px wooden strip edge to edge. `ring`: the mini card's ring around the badge.
  _banner(m, sub, ring = "", pill = "") {
    const c = this._config;
    const nav = c.navigation_path;
    const night = this._night();
    const scene = mlScene({ night, cooking: m.state === "planned", animate: this._animate() });
    const chip = pill ? `<span class="bpill" title="${rcEsc(pill)}" aria-label="${rcEsc(pill)}"><span class="bdot"></span><span class="bpt">${rcEsc(pill)}</span></span>` : "";
    return `
      <div class="banner${night ? " night" : ""}">
        <div class="head${nav ? " nav" : ""}"${nav ? ' role="link" tabindex="0"' : ""}>
          <div class="badge">${ring}<ha-icon icon="${ML_ICONS[m.state]}"></ha-icon></div>
          <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${chip}</div>${sub}</div>
        </div>
        <svg class="room" viewBox="200 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${scene}</svg>
        <div class="ground"></div>
      </div>`;
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    // The mini card's zoom button takes its room on the title's row: there before the pill is measured.
    this._addZoom?.();
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  // The status pill's place, on the banner and on the classic header (see mlPlacePill).
  _measurePill() {
    for (const row of this.shadowRoot?.querySelectorAll?.(".trow") || []) {
      const banner = row.closest(".banner");
      mlPlacePill(banner || row.closest(".head"), row, banner?.querySelector(".ground"));
    }
    fitScene(this.shadowRoot, ".head :is(.title, .subt, .bpill, .rs)", 0.5);
  }

  // Under the title, the meal not shown in big: tonight's dinner while lunch is, else (or without a dinner) tomorrow's.
  _sub(m) {
    if (m.noon && m.lunch && m.tonight) return this._t("chip_tonight", { v: m.tonight.name });
    return m.tomorrow ? this._t("tomorrow_meal", { v: m.tomorrow.name }) : "";
  }

  // The recipe's photo for a plate of `size` px (`mealie_url` set, `recipe_images` not false), else null.
  _photo(meal, size) {
    const c = this._config;
    const url = c.recipe_images === false ? null : mlRecipePhoto(c.mealie_url, meal, size);
    return url && !mlPhotoFailed.has(url) ? url : null;
  }

  _meta(meal) {
    const parts = [];
    if (meal.minutes != null) parts.push(`<span>${mlIcon(ML_SVG.clock)}${rcEsc(this._dur(meal.minutes))}</span>`);
    if (meal.servings != null) parts.push(`<span>${mlIcon(ML_SVG.people)}${rcEsc(this._tn("servings", meal.servings))}</span>`);
    return parts.length ? `<span class="meta">${parts.join("")}</span>` : "";
  }

  // The meal to come in big: today's lunch until `lunch_until`, with tonight's dinner on a line under it; then
  // tonight's dinner alone (lunch is over).
  _today(m) {
    const big = (meal, label, empty) =>
      meal
        ? `<button class="box hero" data-id="${rcEsc(meal.source?.includes(".") ? meal.source : m.plan || "")}">${mlDish(meal.name, 72, this._photo(meal, 72))}<span class="ht"><span class="lbl">${rcEsc(this._t(label))}</span><span class="dish">${rcEsc(meal.name)}</span>${this._meta(meal)}</span></button>`
        : `<div class="box hero empty">${mlPlate(null, 56)}<span class="ht"><span class="lbl">${rcEsc(this._t(label))}</span><span class="dish none">${rcEsc(this._t(empty))}</span></span></div>`;
    const line = (meal, label) =>
      meal
        ? `<div class="box row">${mlDish(meal.name, 36, this._photo(meal, 36))}<span class="rt"><span class="rl">${rcEsc(this._t(label))}</span><span class="rn">${rcEsc(meal.name)}</span></span>${meal.minutes != null ? `<span class="rm">${rcEsc(this._dur(meal.minutes))}</span>` : ""}</div>`
        : "";
    if (m.noon && m.lunch) return big(m.lunch, "noon") + line(m.tonight, "tonight");
    return big(m.tonight, "tonight", "nothing_tonight");
  }

  // The days shown, a plate each (dashed when nothing is planned), today marked, the past faded.
  _week(m) {
    if (this._config.show_week === false) return "";
    // Lunch and dinner each get a plate when a lunch is planned in the days shown; else one plate a day. A day with
    // neither (only a breakfast or a side) shows that meal in the dinner's place rather than two empty plates.
    const two = m.days.some((d) => d.slots.lunch);
    const cells = m.days
      .map((d) => {
        const title = d.meals.length ? d.meals.map((x) => `${this._t(x.type)}: ${x.name}`).join("\n") : this._t("nothing_day");
        const cls = `day${d.today ? " today" : ""}${d.past ? " past" : ""}`;
        const plate = (meal, size) => mlDish(meal?.name, size, this._photo(meal, size));
        const plates = two ? `<span class="pair">${plate(d.slots.lunch, 24)}${plate(d.slots.dinner || (d.slots.lunch ? null : d.main), 24)}</span>` : plate(d.main, 28);
        const inner = `<span class="dn">${rcEsc(this._weekday(d.t))}</span>${plates}`;
        // Editable (Mealie): a day opens the editing popup.
        if (m.edit) return `<button class="${cls}" data-day="${d.key}" data-k="day-${d.key}" title="${rcEsc(title)}" aria-label="${rcEsc(this._t("edit_day", { v: this._dayName(d.t) }))}">${inner}</button>`;
        return `<div class="${cls}" title="${rcEsc(title)}">${inner}</div>`;
      })
      .join("");
    const tom = m.tomorrow ? `<div class="tom">${rcEsc(this._t("tomorrow_meal", { v: "" }).trim())} <b>${rcEsc(m.tomorrow.name)}</b></div>` : "";
    const pen = m.edit ? `<span class="cnt" title="${rcEsc(this._t("edit_hint"))}">${mlIcon(ML_SVG.pen)}</span>` : "";
    return `<div class="box wk"><div class="bh"><span>${rcEsc(this._t(this._config.days === "next7" ? "next_days" : "this_week"))}</span>${pen}</div><div class="days">${cells}</div>${tom}</div>`;
  }

  // The shopping list to tick off: what is left first (by aisle when the items carry one), then what was bought.
  _shopping(m) {
    if (this._config.show_shopping === false || !m.shop || !m.items) return "";
    const head = `<div class="bh">${mlIcon(ML_SVG.cart)}<span>${rcEsc(this._t("shopping"))}</span>${m.items.length ? `<span class="cnt">${rcEsc(this._tn("left", m.open))}</span>` : ""}</div>`;
    if (!m.items.length) return `<div class="box sh">${head}<div class="nothing">${rcEsc(this._t("nothing_to_buy"))}</div></div>`;
    const row = (i) => {
      const done = i.status === "completed";
      const note = i.description ? `<span class="ia">${rcEsc(i.description)}</span>` : "";
      return `<button class="it${done ? " done" : ""}" data-uid="${rcEsc(i.uid)}" aria-pressed="${done}" aria-label="${rcEsc(this._t(done ? "mark_needed" : "mark_bought", { v: i.summary }))}">${mlIcon(done ? ML_SVG.on : ML_SVG.off)}<span class="in">${rcEsc(i.summary)}</span>${note}</button>`;
    };
    return `<div class="box sh">${head}${m.shown.map(row).join("")}</div>`;
  }

  _dayName(t) {
    try {
      return mlIntl(Intl.DateTimeFormat, this._lang(), { weekday: "long", day: "numeric", month: "short" }).format(new Date(t));
    } catch {
      return new Date(t).toDateString();
    }
  }

  // The editing popup, at the top of the card: a day's meal slots, then the chosen slot's recipe search, the leftovers
  // and random shortcuts, and clear / cancel / save. Mealie's set_mealplan, update_mealplan, set_random_mealplan and
  // delete_mealplan actions do the change; the meal plan is fetched again after it. In the slot view, what changes
  // while editing (recipes found, recipe picked, busy, error) is redrawn in `.pb` only, so the search field is never
  // replaced: on a phone, a replaced field would close the keyboard.
  _editor(m) {
    const e = this._edit;
    if (!e) return "";
    const d = m.days.find((x) => x.key === e.day);
    const btn = (k, icon, label) => `<button class="eb" data-k="${k}" aria-label="${rcEsc(label)}" title="${rcEsc(label)}">${mlIcon(icon)}</button>`;
    const title = `${this._dayName(d.t)}${e.type ? ` · ${this._t(e.type)}` : ""}`;
    const head = `<div class="eh">${e.type ? btn("ed-back", ML_SVG.back, this._t("back")) : ""}<span class="et">${rcEsc(title)}</span>${btn("ed-close", ML_SVG.close, this._t("close"))}</div>`;
    if (!e.type) {
      const slots = ML_TYPES.map((type) => {
        const meal = d.slots[type];
        return `<button class="slot" data-type="${type}" data-k="slot-${type}">${mlDish(meal?.name, 32, this._photo(meal, 32))}<span class="rt"><span class="rl">${rcEsc(this._t(type))}</span><span class="rn${meal ? "" : " none"}">${rcEsc(meal?.name || this._t("nothing_day"))}</span></span>${mlIcon(ML_SVG.pen)}</button>`;
      }).join("");
      return `<div class="pop" role="dialog" aria-label="${rcEsc(title)}">${head}${slots}</div>`;
    }
    return `<div class="pop" role="dialog" aria-label="${rcEsc(title)}">${head}<input class="q" data-k="ed-q" type="search" enterkeyhint="search" autocomplete="off" placeholder="${rcEsc(this._t("ed_search"))}" aria-label="${rcEsc(this._t("ed_search"))}" value="${rcEsc(e.q)}"><div class="pb">${this._editorBody(m, e, d)}</div></div>`;
  }

  // The slot view below the search field: the recipes found, the shortcuts, the error and the actions.
  _editorBody(m, e, d) {
    const meal = this._mealieMeal(m, d, e.type);
    const off = e.busy ? " disabled" : "";
    const results =
      e.results == null
        ? `<div class="nothing">…</div>`
        : e.results.length
          ? e.results
              .map(
                (r) =>
                  `<button class="res${e.pick?.id === r.id ? " sel" : ""}" data-rid="${rcEsc(r.id)}" aria-pressed="${e.pick?.id === r.id}">${mlDish(r.name, 28, this._photo({ recipe: r.id, image: r.image }, 28))}<span class="in">${rcEsc(r.name)}</span>${r.minutes != null ? `<span class="ia">${rcEsc(this._dur(r.minutes))}</span>` : ""}</button>`,
              )
              .join("")
          : `<div class="nothing">${rcEsc(this._t("no_recipe"))}</div>`;
    const chip = (k, icon, label) => `<button class="chip" data-k="${k}"${off}>${mlIcon(icon)}<span>${rcEsc(label)}</span></button>`;
    const chips = `<div class="chips">${mlBefore(m.all, e.day, e.type) ? chip("ed-left", ML_SVG.left, this._t("leftovers")) : ""}${chip("ed-rand", ML_SVG.dice, this._t("random"))}</div>`;
    const err = e.err ? `<div class="err" role="alert">${rcEsc(this._t("ed_failed"))}</div>` : "";
    const can = !e.busy && (e.pick || e.q.trim());
    const acts = `<div class="acts">${meal ? `<button class="act danger" data-k="ed-clear"${off}>${rcEsc(this._t("clear"))}</button>` : ""}<span class="sp"></span><button class="act" data-k="ed-cancel"${off}>${rcEsc(this._t("cancel"))}</button><button class="act acc" data-k="ed-save"${can ? "" : " disabled"}>${rcEsc(this._t("save"))}</button></div>`;
    return `<div class="list">${results}</div>${chips}${err}${acts}`;
  }

  // The Mealie entry planned on day `d` for `type` (one the card can update or delete), else null.
  _mealieMeal(m, d, type) {
    const meal = d.slots[type];
    return meal?.id != null && m.entries.includes(meal.source) ? meal : null;
  }

  _redraw() {
    this._sig = null;
    this._render();
  }

  // Redraws the slot view below the search field, in place; the whole card when it isn't on screen.
  _refreshEditor() {
    const root = this.shadowRoot;
    const pb = root?.querySelector(".pop .pb");
    const e = this._edit;
    const d = this._items?.days.find((x) => x.key === e?.day);
    if (!pb?.isConnected || !e?.type || !d) return this._redraw();
    this._content = null;
    pb.innerHTML = this._editorBody(this._items, e, d);
    mlBindPhotos(pb);
    this._bindEditorBody(pb);
    this._fitPop();
  }

  // The card is at least as tall as the popup (it clips what overflows it).
  _fitPop() {
    const pop = this.shadowRoot?.querySelector(".pop");
    const card = this.shadowRoot?.querySelector("ha-card");
    if (!card?.style) return;
    card.style.minHeight = pop?.offsetHeight ? `${pop.offsetHeight + 20}px` : "";
  }

  // The recipes matching the search field (Mealie's get_recipes); the latest search wins.
  _search() {
    const e = this._edit;
    const entry = this._items?.entries?.[0];
    if (!e?.type || !entry) return;
    const seq = (this._searchSeq = (this._searchSeq || 0) + 1);
    const data = { config_entry_id: entry, result_limit: ML_SEARCH_LIMIT };
    if (e.q.trim()) data.search_terms = e.q.trim();
    Promise.resolve(this._hass.callWS({ type: "call_service", domain: "mealie", service: "get_recipes", service_data: data, return_response: true }))
      .then((r) => mlRecipes(r?.response, ML_SEARCH_LIMIT))
      .catch(() => [])
      .then((results) => {
        if (seq !== this._searchSeq || this._edit !== e) return;
        e.results = results;
        this._refreshEditor();
      });
  }

  // A change to the slot being edited: `kind` save (the recipe picked, else the search field as a note), left (a
  // "Leftovers: …" note of the meal before), rand (a random recipe) or clear. The popup closes once Mealie took it,
  // and stays open with an error otherwise; the meal plan is fetched again either way (a change may be half done).
  async _apply(kind) {
    const e = this._edit;
    const m = this._items;
    const d = m?.days.find((x) => x.key === e?.day);
    if (!e?.type || !d || e.busy) return;
    const meal = this._mealieMeal(m, d, e.type);
    const entry = meal?.source || m.entries[0];
    const call = (service, data) => this._hass.callService("mealie", service, { config_entry_id: entry, ...data });
    const slot = { date: e.day, entry_type: e.type };
    let what = null;
    if (kind === "save") what = e.pick ? { recipe_id: e.pick.id } : e.q.trim() ? { note_title: e.q.trim() } : null;
    if (kind === "left") {
      // Leftovers are the meal before again (as in Bonap: the same recipe in two slots in a row); a note-only meal
      // gives a "Leftovers: …" note, kept as it is for leftovers of leftovers.
      const before = mlBefore(m.all, e.day, e.type);
      const prefix = this._t("leftovers_of", { v: "" });
      what = before?.recipe ? { recipe_id: before.recipe } : before ? { note_title: before.name.startsWith(prefix) ? before.name : this._t("leftovers_of", { v: before.name }) } : null;
    }
    // Bonap's markers of the slot's meal (servings, course, guests) stay on the new one.
    const keep = mlMealText(meal?.text).keep;
    if (what && keep) what.note_text = keep;
    if ((kind === "save" || kind === "left") && !what) return;
    e.busy = true;
    e.err = false;
    this._refreshEditor();
    let ok = true;
    try {
      if (kind === "clear") await call("delete_mealplan", { mealplan_id: meal.id });
      else if (kind === "rand") {
        if (meal) await call("delete_mealplan", { mealplan_id: meal.id });
        await call("set_random_mealplan", slot);
      } else if (meal && (what.recipe_id || !meal.recipe)) await call("update_mealplan", { mealplan_id: meal.id, ...slot, ...what });
      else {
        // A recipe replaced by a note: a new entry, as an update might keep the recipe attached.
        if (meal) await call("delete_mealplan", { mealplan_id: meal.id });
        await call("set_mealplan", { ...slot, ...what });
      }
    } catch {
      ok = false;
    }
    if (this._edit === e) {
      if (ok) this._edit = null;
      else Object.assign(e, { busy: false, err: true });
    }
    if (!ok) this._refreshEditor();
    await this._fetch();
  }

  // The editing popup's controls.
  _bindEditor(root) {
    const e = this._edit;
    for (const b of root.querySelectorAll(".day[data-day]") || [])
      b.addEventListener("click", () => {
        this._edit = { day: b.dataset.day, type: null, q: "", results: null, pick: null, busy: false, err: false };
        this._redraw();
      });
    if (!e) return;
    this._fitPop();
    const close = () => {
      this._edit = null;
      this._redraw();
    };
    root.querySelector('[data-k="ed-close"]')?.addEventListener("click", close);
    root.querySelector('[data-k="ed-back"]')?.addEventListener("click", () => this._back());
    root.querySelector(".pop")?.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") close();
    });
    for (const b of root.querySelectorAll(".slot[data-type]") || [])
      b.addEventListener("click", () => {
        Object.assign(e, { type: b.dataset.type, q: "", results: null, pick: null, err: false });
        this._redraw();
        this._search();
      });
    const q = root.querySelector('[data-k="ed-q"]');
    q?.addEventListener("input", (ev) => {
      e.q = ev.target?.value ?? "";
      e.pick = null;
      this._refreshEditor();
      clearTimeout(this._searchTimer);
      this._searchTimer = setTimeout(() => this._search(), ML_SEARCH_WAIT);
    });
    q?.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") this._apply("save");
    });
    if (e.type) this._bindEditorBody(root);
  }

  // Back to the day's meals (not while a change is on its way).
  _back() {
    const e = this._edit;
    if (!e || e.busy) return;
    Object.assign(e, { type: null, q: "", results: null, pick: null, err: false });
    this._redraw();
  }

  // The controls of the slot view below the search field.
  _bindEditorBody(root) {
    const e = this._edit;
    for (const b of root.querySelectorAll(".res[data-rid]") || [])
      b.addEventListener("click", () => {
        const r = e.results?.find((x) => String(x.id) === b.dataset.rid);
        e.pick = e.pick && e.pick.id === r?.id ? null : r || null;
        this._refreshEditor();
      });
    const on = (k, fn) => root.querySelector(`[data-k="${k}"]`)?.addEventListener("click", fn);
    on("ed-cancel", () => this._back());
    on("ed-save", () => this._apply("save"));
    on("ed-left", () => this._apply("left"));
    on("ed-rand", () => this._apply("rand"));
    on("ed-clear", () => this._apply("clear"));
  }

  _draw(m) {
    const c = this._config;
    const status = this._t(`st_${m.state}`);
    if (this._edit && (!m.edit || !m.days.some((d) => d.key === this._edit.day))) this._edit = null;
    const parts = [m.state, m.noon, m.tonight, m.lunch, m.tomorrow, m.days, m.shown, m.open, m.edit, this._edit && `${this._edit.day}|${this._edit.type}`, this._night(), this._dark()];
    if (!this._changed(parts)) return;
    const sub = this._sub(m);
    const subHtml = c.show_subtitle !== false && sub ? `<div class="subt">${rcEsc(sub)}</div>` : "";
    const head =
      c.illustration !== false
        ? this._banner(m, subHtml, "", m.none ? "" : status)
        : `<div class="head${c.navigation_path ? " nav" : ""}"${c.navigation_path ? ' role="link" tabindex="0"' : ""}>
            <div class="badge"><ha-icon icon="${ML_ICONS[m.state]}"></ha-icon></div>
            <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${m.none ? "" : `<span class="pill" title="${rcEsc(status)}" aria-label="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></span>`}</div>${subHtml}</div>
          </div>`;
    const dk = this._dark() ? " dk" : "";
    if (m.none) {
      if (this._paint("empty", `${head}<div class="box nothing">${rcEsc(this._t("none"))}</div>`, "", dk)) this._fitPill();
      return;
    }
    if (!this._paint(m.state, head + this._today(m) + this._week(m) + this._shopping(m) + this._editor(m), "", dk)) return;
    // The search field keeps its caret at the end through the redraw that shows the recipes found.
    const q = this.shadowRoot.activeElement;
    if (q?.dataset?.k === "ed-q" && q.setSelectionRange) q.setSelectionRange(q.value.length, q.value.length);
    this._fitPill();
  }

  _bindAfter(root) {
    mlBindPhotos(root);
    this._bindEditor(root);
    root.querySelector(".hero[data-id]")?.addEventListener("click", (ev) => {
      const id = ev.currentTarget?.dataset?.id;
      if (id) rcMoreInfo(this, id);
    });
    for (const b of root.querySelectorAll(".it[data-uid]") || [])
      b.addEventListener("click", () => {
        const { items, shop } = this._items;
        const item = items?.find((i) => i.uid === b.dataset.uid);
        if (!item) return;
        const status = item.status === "completed" ? "needs_action" : "completed";
        // Shown at once; the list is fetched again when the to-do list reports the change, and the tick is undone
        // when the action fails.
        const asked = (this._asked ||= new Map());
        asked.set(item.uid, { status, at: Date.now() });
        const redraw = () => {
          this._sig = null;
          this._render();
        };
        redraw();
        Promise.resolve(this._hass.callService("todo", "update_item", { entity_id: shop, item: item.uid, status })).catch(() => {
          asked.delete(item.uid);
          redraw();
        });
      });
  }

  static styles = `
    :host { --ml-plate: #ffffff; --ml-plate-in: #fbf3ea; --ml-line: #ead7c3; --ml-check: #ffffff; --ml-acc: #f76707; }
    ha-card.dk { --ml-plate: #2b2f34; --ml-plate-in: #34383e; --ml-line: #4a4f56; --ml-check: #1c1c1c; }
    ha-card.lvl-planned { --c: #f76707; }
    ha-card.lvl-unplanned { --c: #f59f00; }
    ha-card.lvl-empty { --c: var(--rc-idle); }
    .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
    .tt .title { flex: none; }
    .subt { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host([hide-title]) .head .tt { visibility: hidden; }
    .box { all: unset; box-sizing: border-box; display: block; width: 100%; margin-top: 10px; border-radius: 12px; padding: 10px 12px;
           background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .nothing { font-size: 13px; color: var(--secondary-text-color); }
    .sh .nothing { padding: 2px 4px 4px; }
    .box.nothing { margin-top: 10px; }
    .plate { flex: none; display: block; }
    /* The recipe's photo in the plate's well (#18): round, over the drawn food, the plate's rim around it. */
    .dish-pic { position: relative; flex: none; display: block; line-height: 0; }
    .dish-pic .pic { position: absolute; left: 15%; top: 15%; width: 70%; height: 70%; border-radius: 50%; object-fit: cover; background: var(--ml-plate-in); }
    .r .thumb { flex: none; align-self: center; width: 18px; height: 18px; margin: -2px 2px -2px -4px; border-radius: 50%; object-fit: cover; }
    .hero { display: flex; align-items: center; gap: 14px; padding: 12px; margin-top: 12px; }
    button.hero { cursor: pointer; }
    button.hero:focus-visible, .it:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .ht { display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1; }
    .lbl { font-size: 12px; font-weight: 500; letter-spacing: .04em; text-transform: uppercase; color: color-mix(in srgb, var(--ml-acc) 70%, var(--primary-text-color, #212121)); }
    .dish { font-size: 20px; font-weight: 500; line-height: 1.2; color: var(--primary-text-color); overflow-wrap: anywhere; }
    .dish.none { font-size: 15px; font-weight: 400; color: var(--secondary-text-color); }
    .meta { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 13px; color: var(--secondary-text-color); }
    .meta span { display: inline-flex; align-items: center; gap: 4px; }
    .meta svg { width: 15px; height: 15px; color: var(--ml-acc); }
    .row { display: flex; align-items: center; gap: 10px; }
    .rt { display: flex; flex-direction: column; min-width: 0; flex: 1; }
    .rl { font-size: 12px; color: var(--secondary-text-color); }
    .rn { font-size: 15px; font-weight: 500; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .rm { font-size: 13px; color: var(--secondary-text-color); white-space: nowrap; }
    .bh { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--secondary-text-color); margin-bottom: 8px; }
    .bh svg { width: 16px; height: 16px; color: var(--ml-acc); flex: none; }
    .bh .cnt { margin-left: auto; }
    .days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
    .day { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 6px 2px; border-radius: 10px; min-width: 0;
           background: var(--card-background-color, #fff); }
    .day.today { background: color-mix(in srgb, var(--ml-acc) 18%, var(--card-background-color, #fff)); }
    .day.today .dn { color: color-mix(in srgb, var(--ml-acc) 55%, var(--primary-text-color, #212121)); }
    .day.past { opacity: .5; }
    .dn { font-size: 11px; font-weight: 500; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
    .dn::first-letter { text-transform: uppercase; }
    .pair { display: flex; flex-direction: column; align-items: center; gap: 3px; }
    .tom { margin-top: 8px; font-size: 13px; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tom b { font-weight: 500; }
    .sh { padding: 8px 10px; }
    .sh .bh { padding: 2px 4px 2px; margin-bottom: 2px; }
    .it { all: unset; box-sizing: border-box; cursor: pointer; display: flex; align-items: center; gap: 10px; width: 100%; min-height: 36px; padding: 4px; border-radius: 8px; }
    .it:hover { background: color-mix(in srgb, var(--ml-acc) 8%, transparent); }
    .it svg { flex: none; width: 20px; height: 20px; color: var(--secondary-text-color); opacity: .7; }
    .it.done svg { color: var(--ml-acc); opacity: 1; }
    .in { flex: 1; min-width: 0; font-size: 14px; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .it.done .in { text-decoration: line-through; color: var(--secondary-text-color); }
    .ia { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; }
    /* Editing (Mealie): the days are buttons; the popup lies over the top of the card. */
    ha-card { position: relative; }
    button.day { font: inherit; color: inherit; border: 0; margin: 0; cursor: pointer; }
    button.day:hover { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ml-acc) 45%, transparent); }
    button.day:focus-visible, .pop button:focus-visible, .q:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .pop { position: absolute; z-index: 3; top: 10px; left: 10px; right: 10px; box-sizing: border-box; display: flex; flex-direction: column; gap: 6px;
           padding: 10px; border-radius: 14px; background: var(--card-background-color, #fff); color: var(--primary-text-color);
           box-shadow: 0 8px 24px rgba(0,0,0,.18), 0 0 0 1px var(--divider-color, rgba(127,127,127,.2)); }
    .eh { display: flex; align-items: center; gap: 6px; min-height: 32px; }
    .et { flex: 1; min-width: 0; font-size: 15px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .et::first-letter { text-transform: uppercase; }
    .eb { all: unset; box-sizing: border-box; flex: none; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer;
          color: var(--secondary-text-color); background: transparent; border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent); }
    .eb:hover, .chip:hover, .act:not([disabled]):hover { background: color-mix(in srgb, var(--ml-acc) 8%, transparent); border-color: color-mix(in srgb, var(--ml-acc) 40%, transparent); }
    .eb svg, .chip svg { width: 16px; height: 16px; }
    .slot, .res { all: unset; box-sizing: border-box; cursor: pointer; display: flex; align-items: center; gap: 10px; width: 100%; min-height: 44px; padding: 6px 8px; border-radius: 10px;
                  background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .slot > svg:last-child { flex: none; width: 16px; height: 16px; color: var(--ml-acc); }
    .slot:hover, .res:hover { background: color-mix(in srgb, var(--ml-acc) 10%, var(--secondary-background-color, rgba(127,127,127,.08))); }
    .res.sel { background: color-mix(in srgb, var(--ml-acc) 18%, var(--card-background-color, #fff)); box-shadow: inset 0 0 0 1.5px var(--ml-acc); }
    .rn.none { font-weight: 400; color: var(--secondary-text-color); }
    .q { box-sizing: border-box; width: 100%; height: 40px; padding: 0 12px; border-radius: 10px; font: inherit; font-size: 14px; color: var(--primary-text-color);
         border: 1px solid var(--divider-color, rgba(127,127,127,.3)); background: var(--card-background-color, #fff); }
    .pb { display: flex; flex-direction: column; gap: 6px; }
    .list { display: flex; flex-direction: column; gap: 4px; }
    .list .nothing { padding: 8px 4px; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    /* No filled button (ha-* charter): an outline on a see-through face; the main action with an accent outline. */
    .chip { all: unset; box-sizing: border-box; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; height: 30px; padding: 0 10px; border-radius: 18px;
            font-size: 13px; font-weight: 500; color: var(--primary-text-color); background: transparent;
            border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent); }
    .chip svg { color: var(--ml-acc); }
    .acts { display: flex; align-items: center; gap: 6px; margin-top: 2px; }
    .acts .sp { flex: 1; }
    .act { all: unset; box-sizing: border-box; cursor: pointer; height: 34px; padding: 0 13px; border-radius: 18px; font-size: 13px; font-weight: 500;
           color: var(--primary-text-color); background: transparent; border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent); }
    .act.acc { color: color-mix(in srgb, var(--ml-acc) 40%, var(--primary-text-color, #212121)); border-color: color-mix(in srgb, var(--ml-acc) 60%, transparent); }
    .act.danger { color: color-mix(in srgb, var(--error-color, #db4437) 40%, var(--primary-text-color, #212121)); border-color: color-mix(in srgb, var(--error-color, #db4437) 60%, transparent); }
    .act.danger:not([disabled]):hover { background: color-mix(in srgb, var(--error-color, #db4437) 8%, transparent); border-color: color-mix(in srgb, var(--error-color, #db4437) 40%, transparent); }
    .pop button[disabled] { opacity: .45; cursor: default; }
    .err { font-size: 13px; color: var(--error-color, #db4437); padding: 0 4px; }
    @container (max-width: 340px) {
      .hero { gap: 10px; }
      .hero .plate { width: 56px; height: 56px; }
      .dish { font-size: 17px; }
      .days { gap: 2px; }
      .day { padding: 4px 1px; }
      .day .plate { width: 22px; height: 22px; }
    }
    /* Illustrated header (banner): 90 px, edge to edge, the title on the kitchen wall, the kitchen corner at the right,
       a 10 px tiled strip at the bottom. The badge's icon is in the state's colour, grey when idle, by day and night. */
    .banner { position: relative; display: flex; height: 90px; margin: -12px -12px 0; overflow: hidden;
              background: linear-gradient(180deg, #fdeedd 0%, #f9dcc0 100%);
              --bt: #0d2a45; --bs: #3b5b78; --ic: color-mix(in srgb, var(--c) 85%, #10283f); --sw: min(200px, 56%); }
    .banner.night { background: linear-gradient(180deg, #3b2f2a 0%, #4a3a31 100%); --bt: #fff; --bs: rgba(255,255,255,.78); --ic: color-mix(in srgb, var(--c) 72%, #fff); }
    .lvl-empty .banner { --ic: #6b7680; }
    .lvl-empty .banner.night { --ic: #a7b0b8; }
    .banner .head { position: relative; z-index: 1; flex: 1; min-width: 0; height: 80px; box-sizing: border-box;
                    padding: 0 calc(var(--sw) + 4px) 0 14px; flex-wrap: nowrap; }
    .banner .head::after { content: none; }
    .banner .badge { position: relative; color: var(--ic); background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px rgba(13,42,69,.12); }
    .banner.night .badge { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    .banner .title { color: var(--bt); }
    .banner .subt { color: var(--bs); font-size: 13px; }
    /* --sw is the width the text leaves the picture, which fades in after it; --sk its scale. */
    .banner .room { position: absolute; right: 0; bottom: 10px; width: calc(230px * var(--sk, 1)); height: calc(80px * var(--sk, 1)); overflow: hidden;
                    -webkit-mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); }
    .banner:has(.zoom) .room { right: 26px; --sf2: 14px; }
    .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: linear-gradient(#a3afb9, #a3afb9) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, #a9b4be 0 1px, #bcc6ce 1px 20px); }
    .banner.night .ground { background: linear-gradient(#2b323c, #2b323c) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, #2f3742 0 1px, #434d5a 1px 20px); }
    /* The mini card's expand / collapse button: 24 px, frosted, 5 px from the banner's top right corner. */
    .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; margin: 0; color: #33506b;
                    background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
    .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
    .banner .zoom:hover { background: rgba(255,255,255,.75); color: #33506b; }
    .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #fff; }
    .banner .tt { min-width: 0; flex: 1 1 auto; }
    /* Status pill right after the title (see mlPlacePill). */
    .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .trow > .title { flex: 0 1 auto; min-width: 0; }
    .trow > .bpill, .trow > .pill { flex: none; max-width: none; }
    :host([hide-title]) .trow .title { visibility: hidden; }
    .head:has(.trow) { flex-wrap: nowrap; }
    .head:has(.trow)::after { content: none; }
    .bpill { display: inline-flex; align-items: center; gap: 4px; min-width: 0; box-sizing: border-box; overflow: hidden;
             white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px;
             background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
    .banner.night .bpill { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
    .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
    .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    [data-wrap] .trow { display: contents; }
    [data-wrap] .trow > .bpill, [data-wrap] .trow > .pill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
    .banner[data-wrap] .trow > .bpill { max-width: calc(100cqw - 80px); }
    [data-wrap] .subt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    [data-dot] .bpill { padding: 0; background: none; }
    [data-dot] .bpt, [data-dot] .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    [data-dot] .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
    [data-dot] .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    @container (max-width: 200px) {
      .bpill { padding: 0; background: none; }
      .bpt, .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
      .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    }
    /* The mini card: the banner alone, its readings as chips on the wall. */
    ha-card.bn { padding: 0; }
    ha-card.bn > .banner { margin: 0; --sw: min(200px, 46%); }
    /* Narrower cards: the kitchen is drawn smaller (75 %, then 55 % of its height). */
    @container (max-width: 420px) { .banner, ha-card.bn > .banner { --sw: 150px; } }
    @container (max-width: 340px) { .banner, ha-card.bn > .banner { --sw: 112px; --sk: .75; } }
    @container (max-width: 260px) { .banner, ha-card.bn > .banner { --sw: 70px; --sk: .55; } }
    /* The chips that do not fit wrap to a second line, hidden: never a chip cut to "R…". */
    .banner .rs { display: flex; flex-wrap: wrap; gap: 4px; height: 20px; margin: 3px 0 0 -2px; min-width: 0; overflow: hidden; }
    .banner .r { flex: none; max-width: 100%; line-height: 20px; padding: 0 7px; color: var(--bt); background: rgba(255,255,255,.62); cursor: default; }
    .banner .r.acc { color: color-mix(in srgb, var(--ml-acc) 60%, #10283f); background: color-mix(in srgb, var(--ml-acc) 16%, rgba(255,255,255,.7)); }
    .banner.night .r { background: rgba(10,20,40,.4); }
    .banner.night .r.acc { color: color-mix(in srgb, var(--ml-acc) 45%, #fff); background: color-mix(in srgb, var(--ml-acc) 22%, rgba(10,20,40,.5)); }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
const mlSchema = (booleans) => (lang) => [
  { name: "meal_plan", selector: { entity: { multiple: true, domain: ["calendar", "sensor"] } } },
  { name: "shopping_list", selector: { entity: { domain: "todo" } } },
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  { name: "days", selector: { select: { mode: "dropdown", options: ["week", "next7"].map((value) => ({ value, label: rcT(ML_I18N, lang, `ed_days_${value}`) })) } } },
  { name: "shopping_limit", selector: { number: { min: 1, max: 30, step: 1, mode: "box" } } },
  { name: "mealie_url", selector: { text: { type: "url" } } },
  { name: "lunch_until", selector: { time: {} } },
  ...rcBooleans(...booleans),
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(ML_I18N, lang, `ed_theme_${value}`) })) } },
  },
  ...rcAdvanced(ML_I18N, lang, "language"),
];

const ML_HELPERS = ["meal_plan", "shopping_list", "title", "shopping_limit", "mealie_url", "lunch_until", "recipe_images", "edit", "zoom", "language"];

const MealCardEditor = rcEditor({
  card: MealCard,
  helpers: ML_HELPERS,
  schema: mlSchema(["show_title", "show_subtitle", "illustration", "show_week", "show_shopping", "recipe_images", "edit", "animations"]),
});

rcRegister(MealCard, MealCardEditor, "Meal Card", "The week's meal plan and the shopping list: tonight's dinner, the week as plates, and the shopping list to tick off");

// ── Mini card ────────────────────────────────────────────────────────────────
// The meals on two lines: the badge, the title and the state, then tonight's dinner and what is left to buy as chips;
// the zoom button opens the full card in place.
class MealMiniCard extends rcMini(MealCard, "meal-mini-card", "") {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 1;
  }

  _drawMini(m) {
    // Folded back: the editing popup closes, nothing saved.
    this._edit = null;
    const night = this._night();
    // Today's lunch until `lunch_until`, then tonight's dinner, else tomorrow's.
    const lunch = m.noon && m.lunch;
    const shown = lunch ? m.lunch : m.tonight || m.tomorrow;
    const photo = this._photo(shown, 20);
    if (!this._changed(["mini", m.state, m.noon, m.lunch?.name, m.tonight?.name, m.tomorrow?.name, m.open, !!m.items, night, this._dark(), photo])) return;
    const status = this._t(`st_${m.state}`);
    const chip = (text, cls = "", pic = "") =>
      `<span class="r${cls}" title="${rcEsc(text)}">${pic ? `<img class="pic thumb" src="${rcEsc(pic)}" alt="" loading="lazy" decoding="async">` : ""}<span>${rcEsc(text)}</span></span>`;
    const chips = m.none
      ? chip(this._t("none"))
      : [
          lunch ? chip(this._t("sub_lunch", { v: m.lunch.name }), "", photo) : m.tonight ? chip(this._t("chip_tonight", { v: m.tonight.name }), "", photo) : m.tomorrow ? chip(this._t("tomorrow_meal", { v: m.tomorrow.name }), "", photo) : "",
          m.items ? chip(m.open ? this._tn("to_buy", m.open) : this._t("nothing_to_buy"), " acc") : "",
        ].join("");
    const c = this._config;
    // `illustration: false`: the plain mini card, like the full card's plain header.
    const banner = c.illustration !== false;
    const drawn = banner
      ? this._fill(`lvl-${m.state} bn${this._dark() ? " dk" : ""}`, this._banner(m, chips ? `<div class="rs">${chips}</div>` : "", "", m.none ? "" : status))
      : this._paintMini({ level: m.state, icon: ML_ICONS[m.state], status: m.none ? "" : status, chips, cls: this._dark() ? " dk" : "" });
    if (!drawn) return;
    const root = this.shadowRoot;
    if (banner && c.navigation_path) rcBindNav(root.querySelector(".head"), c.navigation_path);
    mlBindPhotos(root);
    this._fitPill();
  }
}

const MealMiniCardEditor = rcEditor({
  card: MealMiniCard,
  helpers: ML_HELPERS,
  schema: mlSchema(["show_title", "show_subtitle", "illustration", "show_week", "show_shopping", "recipe_images", "edit", "animations", "zoom"]),
});

rcRegister(MealMiniCard, MealMiniCardEditor, "Meal Mini Card", "The meals on two lines: tonight's dinner and what is left to buy, with a zoom to the full card");
