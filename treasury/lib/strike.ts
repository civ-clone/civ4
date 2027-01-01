import {
  StrategyNote,
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import {
  experienceDependencies,
  experienceOf,
  levelsTakenOf,
} from '@civ-clone/base-unit-experience/experience';
import { Game } from '@civ-clone/core-game';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitEntry } from '../../tables/units';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { unitEntry } from '../../unit/unitTable';

const keyFor = (player: Player): string =>
  generateKey('civ4-treasury:strike', player);

/** How many turns in the whole game `player` hasn't been able to pay for what they have. Kept in a note, so that a save has it. */
export const turnsOnStrike = (
  player: Player,
  { strategyNotes }: Pick<Game, 'strategyNotes'>
): number => strategyNotes.getByKey<number>(keyFor(player))?.value() ?? 0;

export const setTurnsOnStrike = (
  player: Player,
  turns: number,
  game: Pick<Game, 'strategyNotes'>
): void => {
  if (turns !== turnsOnStrike(player, game)) {
    game.strategyNotes.replace(new StrategyNote(keyFor(player), turns));
  }
};

/** How much a unit is missed, by what it can do. Ours: the original goes by what its computer players would use it for. */
const worthOf = (entry: UnitEntry): number =>
  entry.found
    ? 20
    : entry.builds
    ? entry.domain === 'Sea'
      ? 18
      : 10
    : entry.noBadGoodies
    ? 15
    : entry.spy
    ? 12
    : entry.religionSpreads || entry.corporationSpreads
    ? 8
    : entry.cityDefense
    ? 6
    : entry.domain === 'Immobile'
    ? 4
    : entry.domain === 'Land' && entry.combat
    ? 2
    : 1;

/** Which of `player`'s units goes when they can't be paid, or `null` if none can. */
export const firstToGo = (player: Player, game: Game): Unit | null => {
  const experience = experienceDependencies(game),
    isGarrison = (unit: Unit): boolean =>
      unit.player() === player && unitEntry(unit)?.militaryHappiness === true,
    [first] = game.units
      .getByPlayer(player)
      .flatMap((unit) => {
        const entry = unitEntry(unit),
          tile = unit.tile(),
          inCity = game.cities.getByTile(tile) !== null;

        // Not with anybody aboard, nor the last on guard in a city, nor what nobody could have built.
        if (
          !entry?.cost ||
          ((unit as unknown as Partial<ITransport>).hasCargo?.() ?? false) ||
          (inCity &&
            isGarrison(unit) &&
            game.units.getByTile(tile).filter(isGarrison).length < 2)
        ) {
          return [];
        }

        return [
          {
            unit,
            missed:
              (10000 +
                Math.floor(game.rng() * 1000) +
                entry.cost * 5 +
                experienceOf(unit, experience) * 20 +
                (levelsTakenOf(unit, experience) + 1) * 100) *
              (inCity && unit.defence().value() > 0 ? 2 : 1) *
              (holderOf(tile) === player ? 3 : 1) *
              worthOf(entry),
          },
        ];
      })
      .sort((a, b) => a.missed - b.missed);

  return first?.unit ?? null;
};

export default firstToGo;
