import { configSheet } from "./helper/config-sheet.mjs";

Hooks.once('init', () => {
  // Define custom PbtA tags for The Sprawl. These populate the tag
  // autocomplete for weapons, armour, gear, and cyberware.
  game.pbta.tagConfigOverride = {
    actor: {
      all: '[]',
      character: '[{"value":"owned"},{"value":"hunted"}]',
      npc: '[{"value":"Group"},{"value":"Horde"},{"value":"loyal"},{"value":"wanted"},{"value":"hard to find"},{"value":"unreliable"},{"value":"violent"},{"value":"hated"}]'
    },
    item: {
      all: '[]',
      weapon: '['
        + '{"value":"intimate", "description":"Optimum range: close enough to kiss"},'
        + '{"value":"hand", "description":"Optimum range: close enough to touch"},'
        + '{"value":"close", "description":"Optimum range: within a few steps"},'
        + '{"value":"near", "description":"Optimum range: within a couple dozen metres"},'
        + '{"value":"far", "description":"Optimum range: within a block"},'
        + '{"value":"ex", "description":"Optimum range: several hundred metres away"},'
        + '{"value":"AP", "description":"Target subtracts 2 from their armour value"},'
        + '{"value":"area", "description":"Harms everyone in the area of effect"},'
        + '{"value":"autofire", "description":"Can temporarily gain +area and +reload"},'
        + '{"value":"breach", "description":"Makes big holes in hard targets; +AP and +loud, cannot be silenced"},'
        + '{"value":"clumsy", "description":"Large and unwieldy; hard to move quickly or quietly with"},'
        + '{"value":"dangerous", "description":"On a miss, the user suffers harm"},'
        + '{"value":"discreet", "description":"Easy to hide and often overlooked"},'
        + '{"value":"flechette", "description":"The target\'s armour value is doubled"},'
        + '{"value":"implant", "description":"Concealed within the body via cyberware"},'
        + '{"value":"linked", "description":"Can interface with a neural interface / targeting suite"},'
        + '{"value":"loud", "description":"Unmistakable sound; everyone nearby hears it"},'
        + '{"value":"messy", "description":"Makes a mess of people and things; if +loud, cannot be silenced"},'
        + '{"value":"numerous", "description":"Easy to hide (+discreet) and always more around"},'
        + '{"value":"quick", "description":"If speed matters, quick weapons go first"},'
        + '{"value":"reload", "description":"Must spend time reloading after firing"}'
        + ']',
      armor: '['
        + '{"value":"clumsy", "description":"Large and unwieldy; hard to move quickly or quietly with"},'
        + '{"value":"discreet", "description":"Easy to hide and often overlooked"}'
        + ']',
      gear: '['
        + '{"value":"encrypted"},'
        + '{"value":"jamming"},'
        + '{"value":"satellite relay"},'
        + '{"value":"recording"},'
        + '{"value":"thermographic"},'
        + '{"value":"light amplification"},'
        + '{"value":"magnification"},'
        + '{"value":"flare compensation"},'
        + '{"value":"simsense"},'
        + '{"value":"discreet"}'
        + ']',
      cyberware: '['
        + '{"value":"encrypted"},'
        + '{"value":"inaccessible partition"},'
        + '{"value":"thermographic"},'
        + '{"value":"light amplification"},'
        + '{"value":"magnification"},'
        + '{"value":"flare compensation"},'
        + '{"value":"recording"},'
        + '{"value":"dampening"},'
        + '{"value":"wide frequency"},'
        + '{"value":"jamming"},'
        + '{"value":"satellite relay"},'
        + '{"value":"multi-tasking"},'
        + '{"value":"high capacity"},'
        + '{"value":"high speed"},'
        + '{"value":"substandard", "description":"It works, but not as well as it should"},'
        + '{"value":"unreliable", "description":"Sometimes it doesn\'t work"},'
        + '{"value":"hardware decay", "description":"It works now, but it\'s just a matter of time"},'
        + '{"value":"damaging", "description":"Sometimes it hurts; eventually causes permanent nerve damage"}'
        + ']'
    }
  };
});

Hooks.once('pbtaSheetConfig', () => {
  // Take over the sheet configuration from the PbtA system's TOML form.
  game.settings.set('pbta', 'sheetConfigOverride', true);

  // Load The Sprawl sheet config.
  configSheet();
});

// Clamp Forward and Ongoing to the values The Sprawl actually uses. Forward is
// only ever +1 (assess, etc.) down to -2 (the "interfere" side of help or
// interfere); Ongoing is +1 down to -1. The PbtA system's +/- buttons and
// number inputs are unbounded, so we cap them here before any write. This runs
// for every path that changes the value: the buttons, typing, and the system's
// own auto-reset of Forward after a roll.
const SPRAWL_RESOURCE_LIMITS = {
  "system.resources.forward.value": { min: -2, max: 1 },
  "system.resources.ongoing.value": { min: -1, max: 1 }
};

Hooks.on('preUpdateActor', (actor, changes) => {
  const flat = foundry.utils.flattenObject(changes);
  let touched = false;
  for (const [path, { min, max }] of Object.entries(SPRAWL_RESOURCE_LIMITS)) {
    if (path in flat) {
      const value = Number(flat[path]) || 0;
      const clamped = Math.min(max, Math.max(min, value));
      if (clamped !== value) {
        flat[path] = clamped;
        touched = true;
      }
    }
  }
  // Rewrite the change object in place so the clamped values are what gets saved.
  if (touched) {
    for (const key of Object.keys(changes)) delete changes[key];
    foundry.utils.mergeObject(changes, foundry.utils.expandObject(flat));
  }
});

// Give a freshly-added equipment item a default icon that matches the section it
// was created in (the "+" button stamps system.equipmentType at creation). Only
// applied when the item still has Foundry's generic bag icon, so dragging an
// item that already has its own art from a compendium is never overridden.
const EQUIPMENT_ICONS = {
  weapon: "icons/svg/sword.svg",
  armor: "icons/svg/shield.svg",
  gear: "icons/svg/item-bag.svg",
  cyberware: "icons/svg/clockwork.svg",
  contact: "icons/svg/mystery-man.svg",
  // Corporate clocks (Corp actor) — a clockwork face reads as a countdown clock.
  clock: "icons/svg/clockwork.svg"
};

Hooks.on('preCreateItem', (item, data) => {
  if (item.type !== "equipment") return;
  const icon = EQUIPMENT_ICONS[item.system?.equipmentType];
  if (!icon) return;
  const hasCustomArt = data.img && data.img !== "icons/svg/item-bag.svg";
  if (!hasCustomArt) item.updateSource({ img: icon });
});

// Group the six Harm Clock boxes into the three Sprawl severity bands, each with
// a header, so it is obvious which segments are treatable with first aid, which
// need a professional, and which mean you are out. The system renders the clock
// as six bare checkboxes; we reorganise them in place after render. The click
// handlers live on each checkbox and read data-step, so moving them is safe.
const HARM_BANDS = [
  { key: "firstAid", cls: "harm-band--firstaid", count: 3 },
  { key: "professional", cls: "harm-band--pro", count: 2 },
  { key: "out", cls: "harm-band--out", count: 1 }
];

Hooks.on('renderActorSheet', (app, html) => {
  if (app?.actor?.type !== "character") return;
  const root = html?.[0] ?? html;
  const clock = root?.querySelector?.(".cell--attr-harm .cell__clock");
  if (!clock || clock.dataset.sprawlHarm) return;
  const boxes = Array.from(clock.querySelectorAll("input.attr-clock"));
  const total = HARM_BANDS.reduce((n, b) => n + b.count, 0);
  if (boxes.length !== total) return; // only touch the standard 6-step harm clock
  clock.dataset.sprawlHarm = "1";
  clock.replaceChildren();
  let idx = 0;
  for (const band of HARM_BANDS) {
    const group = document.createElement("div");
    group.className = `harm-group ${band.cls}`;
    const header = document.createElement("div");
    header.className = "harm-group__header";
    header.textContent = game.i18n.localize(`sprawl.character.harmClock.${band.key}`);
    group.appendChild(header);
    const steps = document.createElement("div");
    steps.className = "harm-group__steps";
    for (let k = 0; k < band.count; k++) steps.appendChild(boxes[idx++]);
    group.appendChild(steps);
    clock.appendChild(group);
  }
});

// Corp sheet — draw a six-segment clock on each corporate-clock item row. Each
// corporate clock is an embedded equipment item in the `clock` section, which
// gives the GM native add / rename (the item name) / delete controls. PbtA items
// carry no native clock widget, so we inject one here: six checkboxes reusing the
// Harm Clock's `input.attr-clock` markup, with the 0–6 fill stored in the
// module-owned `the-sprawl.clockValue` flag (kept clear of the system schema).
// The click logic mirrors the system's _onClockClick: clicking box N sets the
// clock to N+1; clicking the current top filled box ticks it down one.
const CORP_CLOCK_SEGMENTS = 6;

Hooks.on('renderActorSheet', (app, html) => {
  if (app?.actor?.system?.customType !== "corp") return;
  const root = html?.[0] ?? html;

  // The corp sheet is only the Corporate Clocks list. The npc base layout adds
  // Description and Moves tabs we don't use, so drop them and the tab bar, and
  // show the equipment (clocks) tab on its own.
  root?.querySelector?.(".sheet-tabs")?.remove();
  root?.querySelector?.('.tab[data-tab="description"]')?.remove();
  root?.querySelector?.('.tab[data-tab="moves"]')?.remove();
  root?.querySelector?.('.tab[data-tab="equipment"]')?.classList.add("active");

  const list = root?.querySelector?.('.cell--group[data-key="clock"] ol.items-list');
  if (!list) return;
  for (const row of list.querySelectorAll('li.item[data-item-id]')) {
    if (row.querySelector(".cell__clock")) continue; // idempotent: don't double-inject
    const item = app.actor.items.get(row.dataset.itemId);
    if (!item) continue;
    const value = Number(item.getFlag("the-sprawl", "clockValue")) || 0;

    const clock = document.createElement("div");
    clock.className = "cell__clock corp-clock";
    for (let i = 0; i < CORP_CLOCK_SEGMENTS; i++) {
      const box = document.createElement("input");
      box.type = "checkbox";
      box.className = "attr-clock";
      box.dataset.step = String(i);
      box.checked = value > i;
      box.disabled = !item.isOwner;
      if (item.isOwner) {
        box.addEventListener("click", async (event) => {
          event.preventDefault();
          const step = Number(event.currentTarget.dataset.step);
          const current = Number(item.getFlag("the-sprawl", "clockValue")) || 0;
          // Click box N -> value N+1; click the current top filled box -> tick down.
          const next = current === step + 1 ? step : step + 1;
          await item.setFlag("the-sprawl", "clockValue", next);
        });
      }
      clock.appendChild(box);
    }

    // Sit the clock just before the native edit/delete controls on the row.
    const controls = row.querySelector(".item-controls");
    if (controls) row.insertBefore(clock, controls);
    else row.appendChild(clock);
  }
});

// Mission sheet is a lean tracker. The npc base layout adds a tabbed main column
// (Description / Moves / Equipment) that a mission never uses — its two clocks
// live in the top row and its fixer/employer/payoff/briefing fields live in the
// left sidebar, both outside the tabs. So strip the whole tabbed column and tag
// the sheet so its remaining left column can fill the freed width (see CSS).
Hooks.on('renderActorSheet', (app, html) => {
  if (app?.actor?.system?.customType !== "mission") return;
  const root = html?.[0] ?? html;
  root?.classList?.add("sprawl-mission");
  root?.querySelector?.(".sheet-main")?.remove();
});

// Set player visibility on creation for the two GM-facing actor types, so the GM
// gets it right with no manual ownership setup. Mission actors grant players
// Observer (mission clocks show, read-only). Corp actors are forced to None
// (GM-only) — set explicitly so a world-level default ownership can't leak the
// corporate clocks to players. The GM can still change either afterward.
Hooks.on('preCreateActor', (actor, data) => {
  const customType = actor.system?.customType ?? data?.system?.customType;
  if (customType === "mission") {
    actor.updateSource({
      ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER }
    });
  } else if (customType === "corp") {
    actor.updateSource({
      ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE }
    });
  }
});
