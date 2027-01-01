import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { findOut, leftOf } from '../../science/lib/progress';
import { knownAdvance } from '../../science/advanceTable';
import { unitEntry } from '../../unit/unitTable';

type DiscoverGame = Pick<
  Game,
  'cities' | 'cityGrowth' | 'extension' | 'playerResearch' | 'rules'
>;

/** The advance that's most in `unit`'s line, of those its player could turn to next: nothing, if none is at all. */
export const advanceFor = (
  unit: Unit,
  { playerResearch }: Pick<Game, 'playerResearch'>
): typeof Advance | null => {
  const flavors = Object.entries(unitEntry(unit)?.flavors ?? {});

  return playerResearch
    .getByPlayer(unit.player())
    .available()
    .map((advance): [typeof Advance, number] => [
      advance,
      flavors.reduce(
        (total, [flavor, weight]) =>
          total +
          weight *
            ((knownAdvance(advance)?.entry.flavors as Record<string, number>)?.[
              flavor
            ] ?? 0),
        0
      ),
    ])
    .reduce<[typeof Advance | null, number]>(
      (best, each) => (each[1] > best[1] ? each : best),
      [null, 0]
    )[0];
};

const peopleOf = (
  player: Player,
  { cities, cityGrowth }: Pick<Game, 'cities' | 'cityGrowth'>
): number =>
  cities
    .getByPlayer(player)
    .filter((city) => !city.destroyed())
    .reduce((total, city) => total + cityGrowth.getByCity(city).size(), 0);

/** How much of `advance` `unit` would find out: the more, the more people its player has, but no more than there is to. */
export const discovered = (
  unit: Unit,
  advance: typeof Advance,
  game: DiscoverGame
): number => {
  const { baseDiscover = 0, discoverMultiplier = 0 } = unitEntry(unit) ?? {};

  return Math.min(
    leftOf(unit.player(), advance, game),
    baseDiscover + discoverMultiplier * peopleOf(unit.player(), game)
  );
};

/** `unit` finds out what it can, and is used up by it. */
export const discover = (
  unit: Unit,
  game: DiscoverGame & Pick<Game, 'engine'>
): boolean => {
  const advance = unit.destroyed() ? null : advanceFor(unit, game),
    amount = advance === null ? 0 : discovered(unit, advance, game);

  if (advance === null || amount <= 0) {
    return false;
  }

  const player = unit.player();

  unit.destroy();
  findOut(player, advance, amount, game, 'GreatPerson');
  game.engine.emit('great-people:discovered', player, advance, amount);

  return true;
};
