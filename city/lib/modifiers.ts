import { SPACE, fortuneOf } from '../../events/Fortune';
import { byTrait, fromTraits } from '../../civilizations/lib/traits';
import { hasPower } from './power';
import { resourcesOf } from '../../network/lib/resources';
import { hasStateReligion } from '../../religion/lib/religions';
import { fromCivics } from '../../civics/lib/civics';
import Buildable from '@civ-clone/core-city-build/Buildable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { isPart, knownProject } from '../../projects/projectTable';
import { unitEntry } from '../../unit/unitTable';
import { knownBuilding } from '../../buildings/buildingTable';
import {
  buildingsIn,
  workingFor,
  workingIn,
} from '../../buildings/lib/buildings';

/** What adds to what a city makes of something, and by how many percent. */
export type Modifier = [source: string, percent: number];

const isCapital = (
  city: City,
  { cityImprovements }: Pick<Game, 'cityImprovements'>
): boolean =>
  buildingsIn(city, { cityImprovements }).some(({ entry }) => entry.capital);

/** What adds to `city`'s production, of `item` if it's building one. */
export const productionModifiers = (
  city: City,
  item: typeof Buildable | null,
  game: Game
): Modifier[] => {
  const resources = resourcesOf(city, game),
    building = item === null ? null : knownBuilding(item as never),
    project = item === null ? null : knownProject(item),
    isForSpace = project !== null && isPart(project),
    unit = item === null ? null : unitEntry(item as unknown as typeof Unit),
    power = hasPower(city, game);

  return [
    // What its leader has a way with.
    ...byTrait(
      city.player(),
      unit?.productionTraits ?? building?.entry.productionTraits
    ),
    ...(building?.kind.maxGlobalInstances !== undefined
      ? fromTraits(
          city.player(),
          (trait) => trait.maxGlobalBuildingProductionModifier
        )
      : building?.kind.maxPlayerInstances !== undefined
      ? fromTraits(
          city.player(),
          (trait) => trait.maxPlayerBuildingProductionModifier
        )
      : []),
    // How they're governed, in the capital above all.
    ...fromCivics(
      city.player(),
      ({ capitalYieldModifiers, militaryProductionModifier, yieldModifiers }) =>
        (yieldModifiers?.production ?? 0) +
        (isCapital(city, game) ? capitalYieldModifiers?.production ?? 0 : 0) +
        (unit?.militaryProduction ? militaryProductionModifier ?? 0 : 0),
      game
    ),
    ...(building !== null && hasStateReligion(city, game)
      ? fromCivics(
          city.player(),
          ({ stateReligionBuildingProductionModifier }) =>
            stateReligionBuildingProductionModifier,
          game
        )
      : []),
    // What it's made of comes ready to hand.
    ...Object.entries(
      (building ?? project)?.entry.bonusProductionModifiers ?? {}
    ).filter(([key]) => resources.has(key)),
    // What's for space wherever it's made.
    [
      'event',
      isForSpace
        ? fortuneOf(city, SPACE, game) + fortuneOf(city.player(), SPACE, game)
        : 0,
    ] as Modifier,
    ...(isForSpace
      ? workingFor(city.player(), game).map(
          ({ building, entry }): Modifier => [
            building.name,
            entry.globalSpaceProductionModifier ?? 0,
          ]
        )
      : []),
    ...workingIn(city, game).map(
      ({ building, entry }): Modifier => [
        building.name,
        (entry.yieldModifiers?.production ?? 0) +
          (entry.bonusYieldModifiers ?? [])
            .filter(({ bonusType }) => resources.has(bonusType))
            .reduce(
              (total, { yieldModifiers }) => total + yieldModifiers.production,
              0
            ) +
          (power ? entry.powerYieldModifiers?.production ?? 0 : 0) +
          (isForSpace ? entry.spaceProductionModifier ?? 0 : 0) +
          (unit === null
            ? 0
            : entry.domainProductionModifiers?.[unit.domain] ?? 0) +
          (unit?.militaryProduction
            ? entry.militaryProductionModifier ?? 0
            : 0),
      ]
    ),
  ].filter(([, percent]) => percent !== 0);
};

/** The same of what its commerce goes to, as the tables name it. */
export const commerceModifiers = (
  city: City,
  kind: 'culture' | 'espionage' | 'gold' | 'research',
  game: Pick<Game, 'cityImprovements' | 'extension' | 'playerResearch'>
): Modifier[] => [
  ...workingIn(city, game)
    .map(
      ({ building, entry }): Modifier => [
        building.name,
        entry.commerceModifiers?.[kind] ?? 0,
      ]
    )
    .filter(([, percent]) => percent !== 0),
  ...(kind === 'gold'
    ? []
    : fromCivics(
        city.player(),
        ({ commerceModifiers }) => commerceModifiers?.[kind],
        game
      )),
];

/** What adds to all `city`'s commerce, before it's shared out. */
export const tradeModifiers = (
  city: City,
  game: Pick<Game, 'cityImprovements' | 'extension'>
): Modifier[] =>
  isCapital(city, game)
    ? fromCivics(
        city.player(),
        ({ capitalYieldModifiers }) => capitalYieldModifiers?.commerce,
        game
      )
    : [];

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
