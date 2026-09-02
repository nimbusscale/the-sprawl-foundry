export const configSheet = async () => {
  const i18n = (key) => game.i18n.localize(key);

  game.pbta.sheetConfig = {
    // The Sprawl is a standard 2d6 + stat Powered by the Apocalypse game.
    rollFormula: "2d6",
    minMod: -2,
    maxMod: 3,
    // The Sprawl has no stat-based advantage/disadvantage, so no statToggle.
    rollResults: {
      success: {
        start: 10,
        end: null,
        label: i18n("sprawl.rollResults.success")
      },
      partial: {
        start: 7,
        end: 9,
        label: i18n("sprawl.rollResults.partial")
      },
      failure: {
        start: null,
        end: 6,
        label: i18n("sprawl.rollResults.failure")
      }
    },
    actorTypes: {
      character: {
        // The six Sprawl stats (rated -1 to +2 at creation, capped at +3).
        stats: {
          cool: { label: i18n("sprawl.character.stats.cool"), value: 0 },
          edge: { label: i18n("sprawl.character.stats.edge"), value: 0 },
          meat: { label: i18n("sprawl.character.stats.meat"), value: 0 },
          mind: { label: i18n("sprawl.character.stats.mind"), value: 0 },
          style: { label: i18n("sprawl.character.stats.style"), value: 0 },
          synth: { label: i18n("sprawl.character.stats.synth"), value: 0 }
        },
        // Description tab — free-form narrative fields (rich text editors).
        details: {
          look: { label: i18n("sprawl.character.details.look.label"), value: "" },
          biography: { label: i18n("sprawl.character.details.biography.label"), value: "" }
        },
        // Top attributes — the countdown-clock and resource trackers.
        attributes: {
          harm: {
            label: i18n("sprawl.character.attrTop.harm.label"),
            // No description: the banded First Aid / Professional / Out headers
            // (added in the sheet render hook) already convey the segments.
            description: null,
            customLabel: false,
            userLabel: false,
            position: "top",
            type: "Clock",
            value: 0,
            max: 6,
            steps: ["1500", "1800", "2100", "2200", "2300", "0000"]
          },
          armor: {
            label: i18n("sprawl.character.attrTop.armor.label"),
            description: i18n("sprawl.character.attrTop.armor.description"),
            customLabel: false,
            userLabel: false,
            position: "top",
            type: "Number",
            value: 0
          },
          cred: {
            label: i18n("sprawl.character.attrTop.cred.label"),
            description: i18n("sprawl.character.attrTop.cred.description"),
            customLabel: false,
            userLabel: false,
            position: "top",
            type: "Number",
            value: 0
          },
          xp: {
            label: i18n("sprawl.character.attrTop.xp.label"),
            description: i18n("sprawl.character.attrTop.xp.description"),
            customLabel: false,
            userLabel: false,
            position: "top",
            type: "Resource",
            value: 0,
            max: 10
          }
        },
        // Left attributes — narrative fields and mission holds.
        attrLeft: {
          directives: {
            label: i18n("sprawl.character.attrLeft.directives.label"),
            description: i18n("sprawl.character.attrLeft.directives.description"),
            customLabel: false,
            userLabel: false,
            position: "left",
            type: "LongText",
            value: ""
          },
          links: {
            label: i18n("sprawl.character.attrLeft.links.label"),
            description: i18n("sprawl.character.attrLeft.links.description"),
            customLabel: false,
            userLabel: false,
            position: "left",
            type: "LongText",
            value: ""
          },
          intel: {
            label: i18n("sprawl.character.attrLeft.intel.label"),
            description: i18n("sprawl.character.attrLeft.intel.description"),
            customLabel: false,
            userLabel: false,
            position: "left",
            type: "Number",
            value: 0
          },
          gearHold: {
            label: i18n("sprawl.character.attrLeft.gearHold.label"),
            description: i18n("sprawl.character.attrLeft.gearHold.description"),
            customLabel: false,
            userLabel: false,
            position: "left",
            type: "Number",
            value: 0
          },
          // Playbook-specific fields
          vehicles: {
            label: i18n("sprawl.character.attrLeft.vehicles.label"),
            description: i18n("sprawl.character.attrLeft.vehicles.description"),
            customLabel: false,
            userLabel: false,
            position: "left",
            type: "LongText",
            playbook: "Driver",
            value: ""
          },
          cyberdeck: {
            label: i18n("sprawl.character.attrLeft.cyberdeck.label"),
            description: i18n("sprawl.character.attrLeft.cyberdeck.description"),
            customLabel: false,
            userLabel: false,
            position: "left",
            type: "LongText",
            playbook: "Hacker",
            value: ""
          }
        },
        moveTypes: {
          basic: {
            label: i18n("sprawl.character.moveTypes.basic.label"),
            moves: [],
            creation: true
          },
          playbook: {
            label: i18n("sprawl.character.moveTypes.playbook.label"),
            moves: [],
            playbook: true
          },
          matrix: {
            label: i18n("sprawl.character.moveTypes.matrix.label"),
            moves: []
          },
          directive: {
            label: i18n("sprawl.character.moveTypes.directive.label"),
            moves: []
          }
        },
        equipmentTypes: {
          weapon: {
            label: i18n("sprawl.character.equipmentTypes.weapon.label"),
            moves: []
          },
          armor: {
            label: i18n("sprawl.character.equipmentTypes.armor.label"),
            moves: []
          },
          gear: {
            label: i18n("sprawl.character.equipmentTypes.gear.label"),
            moves: []
          },
          cyberware: {
            label: i18n("sprawl.character.equipmentTypes.cyberware.label"),
            moves: []
          },
          // Contacts live here as one item per contact — easy to add, edit, and
          // remove as the character's network grows over a campaign.
          contact: {
            label: i18n("sprawl.character.equipmentTypes.contact.label"),
            moves: []
          }
        }
      },
      // Threats / NPCs. The Sprawl's MC runs Groups, Loners, Places, etc.
      npc: {
        attributes: {
          harm: {
            label: i18n("sprawl.npc.attrTop.harm.label"),
            description: i18n("sprawl.npc.attrTop.harm.description"),
            customLabel: false,
            userLabel: false,
            position: "top",
            type: "Clock",
            value: 0,
            max: 6,
            steps: ["1500", "1800", "2100", "2200", "2300", "0000"]
          },
          armor: {
            label: i18n("sprawl.npc.attrTop.armor.label"),
            description: null,
            customLabel: false,
            userLabel: false,
            position: "top",
            type: "Number",
            value: 0
          }
        },
        attrLeft: {
          threatType: {
            label: i18n("sprawl.npc.attrLeft.threatType.label"),
            description: i18n("sprawl.npc.attrLeft.threatType.description"),
            customLabel: false,
            userLabel: false,
            position: "left",
            type: "LongText",
            value: ""
          },
          instinct: {
            label: i18n("sprawl.npc.attrLeft.instinct.label"),
            description: i18n("sprawl.npc.attrLeft.instinct.description"),
            customLabel: false,
            userLabel: false,
            position: "left",
            type: "LongText",
            value: ""
          },
          tags: {
            label: i18n("sprawl.npc.attrLeft.tags.label"),
            description: null,
            customLabel: false,
            userLabel: false,
            position: "left",
            type: "LongText",
            value: ""
          }
        },
        moveTypes: {
          custom: {
            label: i18n("sprawl.npc.moveTypes.custom.label"),
            moves: []
          }
        },
        equipmentTypes: {
          weapon: {
            label: i18n("sprawl.npc.equipmentTypes.weapon.label"),
            moves: []
          },
          gear: {
            label: i18n("sprawl.npc.equipmentTypes.gear.label"),
            moves: []
          }
        }
      },
      // Mission — one actor per mission. A lean tracker holding the two mission
      // clocks (Legwork = how much noise the crew makes, Action = how alert the
      // target is) plus a little metadata, so the Actors directory doubles as the
      // mission log. baseType "npc" gives the leaner GM-facing layout (no stats).
      // Mission actors auto-grant players Observer on creation (see the
      // preCreateActor hook) so the clocks show to players with no GM setup.
      mission: {
        label: i18n("sprawl.mission.label"),
        baseType: "npc",
        attributes: {
          legwork: {
            label: i18n("sprawl.mission.attrTop.legwork.label"),
            description: i18n("sprawl.mission.attrTop.legwork.description"),
            customLabel: false,
            userLabel: false,
            position: "top",
            type: "Clock",
            value: 0,
            max: 6,
            steps: ["1500", "1800", "2100", "2200", "2300", "0000"]
          },
          action: {
            label: i18n("sprawl.mission.attrTop.action.label"),
            description: i18n("sprawl.mission.attrTop.action.description"),
            customLabel: false,
            userLabel: false,
            position: "top",
            type: "Clock",
            value: 0,
            max: 6,
            steps: ["1500", "1800", "2100", "2200", "2300", "0000"]
          }
        },
        attrLeft: {
          fixer: {
            label: i18n("sprawl.mission.attrLeft.fixer.label"),
            description: i18n("sprawl.mission.attrLeft.fixer.description"),
            customLabel: false,
            userLabel: false,
            position: "left",
            type: "LongText",
            value: ""
          },
          employer: {
            label: i18n("sprawl.mission.attrLeft.employer.label"),
            description: i18n("sprawl.mission.attrLeft.employer.description"),
            customLabel: false,
            userLabel: false,
            position: "left",
            type: "LongText",
            value: ""
          },
          payoff: {
            label: i18n("sprawl.mission.attrLeft.payoff.label"),
            description: i18n("sprawl.mission.attrLeft.payoff.description"),
            customLabel: false,
            userLabel: false,
            position: "left",
            type: "Number",
            value: 0
          },
          description: {
            label: i18n("sprawl.mission.attrLeft.description.label"),
            description: i18n("sprawl.mission.attrLeft.description.description"),
            customLabel: false,
            userLabel: false,
            position: "left",
            type: "LongText",
            value: ""
          }
        }
      },
      // Corp — one actor holding a dynamic list of named corporate clocks, each
      // tracking how much a corporation knows about and cares about the crew.
      // Each clock is an embedded equipment item in the `clock` section, so the
      // GM gets native add / rename / delete; a renderActorSheet hook draws the
      // six-segment clock widget on each row (fill stored in the-sprawl.clockValue
      // flag). Corp actors keep default (GM-only) ownership.
      corp: {
        label: i18n("sprawl.corp.label"),
        baseType: "npc",
        // The whole sheet is just the Corporate Clocks list — no notes, no
        // description/moves tabs (the renderActorSheet hook strips those).
        equipmentTypes: {
          clock: {
            label: i18n("sprawl.corp.equipmentTypes.clock.label"),
            moves: []
          }
        }
      }
    }
  };

  // Hide PbtA sheet-config options that aren't relevant to The Sprawl.
  await game.settings.set('pbta', 'hideRollFormula', true);
  // Forward and Ongoing are core Sprawl modifiers: the system auto-adds them to
  // every move roll and clears Forward afterward. Kept as free number fields so
  // they can hold +1 (assess, etc.), -1 ongoing, and the -2 forward from the
  // "interfere" side of help or interfere.
  await game.settings.set('pbta', 'hideForward', false);
  await game.settings.set('pbta', 'hideOngoing', false);
  // Hold is always move-specific in The Sprawl (Console Cowboy, assess, etc.);
  // the two holds that matter mechanically are [Intel] and [Gear], which are
  // their own left-column fields. So the generic global Hold resource is hidden.
  await game.settings.set('pbta', 'hideHold', true);
  // The Sprawl has no advantage/disadvantage (3d6 keep 2), so hide Roll Mode.
  await game.settings.set('pbta', 'hideRollMode', true);
  await game.settings.set('pbta', 'hideUses', false);
};
