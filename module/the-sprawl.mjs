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
  contact: "icons/svg/mystery-man.svg"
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
