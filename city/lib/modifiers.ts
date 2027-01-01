import Buildable from '@civ-clone/core-city-build/Buildable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { unitEntry } from '../../unit/unitTable';
import { workingIn } from '../../buildings/lib/buildings';

/** What adds to what a city makes of something, and by how many percent. */
export type Modifier = [source: string, percent: number];

type ModifierGame = Pick<Game, 'cityImprovements' | 'playerResearch'>;

/** Whether `city` has electricity. */
export const hasPower = (city: City, game: ModifierGame): boolean =>
  workingIn(city, game).some(({ entry }) => entry.power);

/** What adds to `city`'s production, of `item` if it's building one. */
export const productionModifiers = (
  city: City,
  item: typeof Buildable | null,
  game: ModifierGame
): Modifier[] => {
  const unit = item === null ? null : unitEntry(item as unknown as typeof Unit),
    power = hasPower(city, game);

  return workingIn(city, game)
    .map(
      ({ building, entry }): Modifier => [
        building.name,
        (entry.yieldModifiers?.production ?? 0) +
          (power ? entry.powerYieldModifiers?.production ?? 0 : 0) +
          (unit === null
            ? 0
            : entry.domainProductionModifiers?.[unit.domain] ?? 0) +
          (unit?.militaryProduction
            ? entry.militaryProductionModifier ?? 0
            : 0),
      ]
    )
    .filter(([, percent]) => percent !== 0);
};

/** The same of what its commerce goes to, as the tables name it. */
export const commerceModifiers = (
  city: City,
  kind: 'culture' | 'espionage' | 'gold' | 'research',
  game: ModifierGame
): Modifier[] =>
  workingIn(city, game)
    .map(
      ({ building, entry }): Modifier => [
        building.name,
        entry.commerceModifiers?.[kind] ?? 0,
      ]
    )
    .filter(([, percent]) => percent !== 0);

/** All of `modifiers` together, as what 100 becomes. */
export const percentOf = (modifiers: Modifier[]): number =>
  Math.max(
    0,
    modifiers.reduce((total, [, percent]) => total + percent, 100)
  );

/**
 * What each of `modifiers` adds to `base`. They're added up before it's multiplied, so what they come to is rounded down
 *  once, and each is given what it takes the total to beyond those before it.
 */
export const sharesOf = (
  base: number,
  modifiers: Modifier[]
): [source: string, amount: number][] =>
  modifiers.map(([source], index) => {
    const upTo = (count: number): number =>
      Math.floor((base * percentOf(modifiers.slice(0, count))) / 100);

    return [source, upTo(index + 1) - upTo(index)];
  });
