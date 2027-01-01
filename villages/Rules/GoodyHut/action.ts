import {
  Advance,
  Gold,
  Nomads,
  VillageAmbush,
  VillageHealing,
  VillageLesson,
  VillageMap,
} from '../../Villages';
import { GoodyEntry, goodies } from '../../../tables/goodies';
import Action from '@civ-clone/core-goody-hut/Rules/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import GoodyHutAction from '@civ-clone/core-goody-hut/Action';
import Unit from '@civ-clone/core-unit/Unit';
import { apart } from '../../../world/lib/apart';
import { knownAdvance } from '../../../science/advanceTable';
import { unitEntry } from '../../../unit/unitTable';
import { unitFor } from '../../../unit/lib/training';

/** How many turns in a village first teaches a unit anything, and first gives one that attacks. */
const FIRST_LESSON = 10,
  FIRST_FIGHTER = 20;

/** How near a player's only city to a village is for it to be let be. */
const NEAR_THE_ONLY_CITY = 7;

/** Which of the table's outcomes each of what a village offered is. */
const keys = new WeakMap<GoodyHutAction, string>();

export const outcomeOf = (action: GoodyHutAction): string | undefined =>
  keys.get(action);

/** `sides` counted from nothing, as a die of the game's has it. */
const roll = (sides: number | undefined, rng: () => number): number =>
  Math.floor((sides ?? 0) * rng());

/** What could come of a unit going into a village. How likely each is comes after (`discovered`). */
export const getRules = (game: Game): Action[] => {
  const elapsed = (): number => game.turn.value() - 1,
    toLearn = (unit: Unit) =>
      game.playerResearch
        .getByPlayer(unit.player())
        .available()
        .filter((advance) => knownAdvance(advance)?.entry.goodyTech),
    kindOf = (entry: GoodyEntry, unit: Unit) =>
      unitFor(unit.player(), entry.unitClass ?? ''),
    offers = (
      entry: GoodyEntry
    ): [
      (goodyHut: GoodyHut, unit: Unit) => boolean,
      (goodyHut: GoodyHut, unit: Unit) => GoodyHutAction
    ] =>
      entry.gold !== undefined
        ? [
            () => true,
            (hut, unit) =>
              new Gold(
                hut,
                unit,
                game.playerTreasuries,
                entry.gold! +
                  roll(entry.goldRand1, game.rng) +
                  roll(entry.goldRand2, game.rng)
              ),
          ]
        : entry.mapRange !== undefined
        ? [() => true, (hut, unit) => new VillageMap(hut, unit, entry, game)]
        : entry.unitClass !== undefined
        ? [
            (hut, unit) => {
              const kind = kindOf(entry, unit);

              return (
                kind !== null &&
                (kind.entry.combat === undefined ||
                  kind.entry.onlyDefensive === true ||
                  elapsed() >= FIRST_FIGHTER)
              );
            },
            (hut, unit) =>
              new Nomads(hut, unit, kindOf(entry, unit)!.unit, game.rules),
          ]
        : entry.experience !== undefined
        ? [
            (hut, unit) =>
              unitEntry(unit)?.combatType !== undefined &&
              elapsed() >= FIRST_LESSON,
            (hut, unit) => new VillageLesson(hut, unit, entry, game),
          ]
        : entry.healing !== undefined
        ? [
            (hut, unit) => unit.damage() >= (entry.damagePrereq ?? 0),
            (hut, unit) => new VillageHealing(hut, unit, entry, game),
          ]
        : entry.tech
        ? [
            (hut, unit) => toLearn(unit).length > 0,
            (hut, unit) => {
              const advances = toLearn(unit);

              return new Advance(
                hut,
                unit,
                game.playerResearch,
                game.rng,
                advances[roll(advances.length, game.rng)]
              );
            },
          ]
        : [
            (hut, unit) => {
              const cities = game.cities
                .getByPlayer(unit.player())
                .filter((city) => !city.destroyed());

              return (
                unitEntry(unit)?.noBadGoodies !== true &&
                cities.length > 0 &&
                (cities.length > 1 ||
                  apart(hut.tile(), cities[0].tile()).distance >
                    NEAR_THE_ONLY_CITY)
              );
            },
            (hut, unit) => new VillageAmbush(hut, unit, entry, game),
          ];

  return goodies.map((entry): Action => {
    const [when, outcome] = offers(entry);

    return new Action(
      `civ4-villages:goody-hut/action/${entry.key}`,
      new Criterion(when),
      new Effect((goodyHut: GoodyHut, unit: Unit): GoodyHutAction => {
        const action = outcome(goodyHut, unit);

        keys.set(action, entry.key);

        return action;
      })
    );
  });
};

export default getRules;
