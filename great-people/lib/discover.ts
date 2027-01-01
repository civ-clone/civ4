import { CostContext, listPrice, researchCost } from '../../science/lib/cost';
import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { findOut, leftOf } from '../../science/lib/progress';
import { knownAdvance } from '../../science/advanceTable';
import { unitEntry } from '../../unit/unitTable';

type DiscoverGame = CostContext &
  Pick<Game, 'cities' | 'cityGrowth' | 'extension'>;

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
  const player = unit.player(),
    { baseDiscover = 0, discoverMultiplier = 0 } = unitEntry(unit) ?? {},
    research = game.playerResearch.getByPlayer(player);

  // What others know of it, or what leads to it, is off the price here, so it's off what they find as well.
  return Math.min(
    leftOf(player, advance, game),
    Math.floor(
      ((baseDiscover + discoverMultiplier * peopleOf(player, game)) *
        researchCost(advance, research, game)) /
        listPrice(advance, player, game)
    )
  );
};

/** `unit` finds out what it can of `advance`, and is used up by it: nothing, if that's no longer what it would. */
export const discover = (
  unit: Unit,
  advance: typeof Advance,
  game: DiscoverGame & Pick<Game, 'engine'>
): boolean => {
  const amount =
    unit.destroyed() || advanceFor(unit, game) !== advance
      ? 0
      : discovered(unit, advance, game);

  if (amount <= 0) {
    return false;
  }

  const player = unit.player();

  unit.destroy();
  findOut(player, advance, amount, game, 'GreatPerson');
  game.engine.emit('great-people:discovered', player, advance, amount);

  return true;
};
