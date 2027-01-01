import { hasCivic } from './civics';
import { hurries } from '../../tables/hurries';
import { percentOf, productionModifiers } from '../../city/lib/modifiers';
import Buildable from '@civ-clone/core-city-build/Buildable';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
import { Production } from '../../city/Yields';
import Unit from '@civ-clone/core-unit/Unit';
import { cityWorks } from '../../city/CityWorks';
import { cityStrains } from '@civ-clone/base-city-strain/CityStrain';
import { defines } from '../../tables/defines';
import { inDisorder } from '../../city/lib/inDisorder';
import { isBuying } from '@civ-clone/base-treasury/lib/buy';
import { knownBuilding } from '../../buildings/buildingTable';
import { settle } from '../../happiness/lib/settle';
import { speeds } from '../../tables/speeds';
import { workingFor, workingIn } from '../../buildings/lib/buildings';

const speed = speeds.find(({ key }) => key === 'Normal')!,
  hurryCalled = (kind: string) => hurries.find(({ key }) => key === kind)!,
  withGold = hurryCalled('Gold'),
  withPeople = hurryCalled('Population');

/** For how many turns an order of its player's is held against them, where it's `turns` at the usual speed. */
export const turnsHeld = (turns: number): number =>
  Math.max(1, Math.floor((turns * speed.hurryConscriptAngerPercent) / 100));

/** For how many turns `city` holds being hurried against its player: each time adds as many. */
export const hurryAngerTurns = (
  city: City,
  game: Pick<Game, 'cityImprovements' | 'playerResearch'>
): number =>
  Math.max(
    1,
    Math.floor(
      (turnsHeld(defines.HURRY_ANGER_DIVISOR) *
        Math.max(
          0,
          workingIn(city, game).reduce(
            (total, { entry }) => total + (entry.hurryAngerModifier ?? 0),
            100
          )
        )) /
        100
    )
  );

/** Whether `city`'s player can hurry so, and it would do as it's told: a unit or a building, a wonder too, but nothing it goes on with for ever. */
const mayHurry = (
  cityBuild: CityBuild,
  kind: 'Gold' | 'Population',
  game: Game
): boolean =>
  hasCivic(
    cityBuild.city().player(),
    ({ hurrys }) => hurrys?.[kind] !== undefined,
    game
  ) &&
  (isBuying(cityBuild, Unit) ||
    (isBuying(cityBuild, CityImprovement) &&
      knownBuilding(cityBuild.building()!.item() as never) !== null)) &&
  !inDisorder(cityBuild.city(), [], game);

/** As what 100 becomes, how much more than what's left hurrying counts it as: wonders are dearer, and what's only just begun. */
const hurryPercent = (cityBuild: CityBuild, game: Game): number => {
  const building = knownBuilding(cityBuild.building()!.item() as never);

  return [
    building?.entry.hurryCostModifier ?? 0,
    cityBuild.progress().value() === 0 ? defines.NEW_HURRY_MODIFIER : 0,
    workingFor(cityBuild.city().player(), game).reduce(
      (total, { entry }) => total + (entry.globalHurryModifier ?? 0),
      0
    ),
  ].reduce(
    (total, modifier) =>
      Math.floor((total * Math.max(0, modifier + 100)) / 100),
    100
  );
};

/** What's left to make, as hurrying counts it. */
const leftOf = (cityBuild: CityBuild, game: Game): number =>
  Math.ceil((cityBuild.remaining() * hurryPercent(cityBuild, game)) / 100);

/** Notes that the city has got as far as it has, or as `progress`, with what it's building, so as not to lose it if it turns to something else. */
export const noteProgress = (
  cityBuild: CityBuild,
  game: Pick<Game, 'extension'>,
  progress: number = cityBuild.progress().value()
): void =>
  game
    .extension(cityWorks)
    .forCity(cityBuild.city())
    .setBegun(
      cityBuild.building()!.item() as unknown as typeof Buildable,
      progress
    );

/** What it costs to finish what `cityBuild` is at with gold, or nothing where that can't be done. */
export const goldToHurry = (cityBuild: CityBuild, game: Game): number | null =>
  mayHurry(cityBuild, 'Gold', game)
    ? Math.max(1, leftOf(cityBuild, game) * withGold.goldPerProduction!)
    : null;

/** What a city would make of `production`, going into what it's building. */
const worthOf = (
  production: number,
  cityBuild: CityBuild,
  game: Game
): number =>
  Math.floor(
    (production *
      percentOf(
        productionModifiers(
          cityBuild.city(),
          cityBuild.building()!.item() as unknown as typeof Buildable,
          game
        )
      )) /
      100
  );

/** How many of `city`'s people it takes to finish what it builds, or nothing where they can't: never more than half of them. */
export const citizensToHurry = (city: City, game: Game): number | null => {
  const cityBuild = game.cityBuilds.getByCity(city);

  if (!mayHurry(cityBuild, 'Population', game)) {
    return null;
  }

  const left = leftOf(cityBuild, game),
    worth = worthOf(left, cityBuild, game),
    // The more it would make of their work, the less of it there is to do, as far as that divides.
    work = worth > 0 ? Math.ceil((left * left) / worth) : left,
    citizens = Math.max(
      1,
      Math.ceil(work / withPeople.productionPerPopulation!)
    );

  return citizens <= Math.floor(game.cityGrowth.getByCity(city).size() / 2)
    ? citizens
    : null;
};

/** Spends them. It's done at the start of the city's next turn, as it would have been, and what they made too much of is left over. */
export const hurryWithCitizens = (city: City, game: Game): boolean => {
  const citizens = citizensToHurry(city, game);

  if (citizens === null) {
    return false;
  }

  const cityBuild = game.cityBuilds.getByCity(city),
    growth = game.cityGrowth.getByCity(city),
    made = Math.floor(
      (worthOf(
        citizens * withPeople.productionPerPopulation!,
        cityBuild,
        game
      ) *
        100) /
        Math.max(1, hurryPercent(cityBuild, game))
    );

  cityBuild.add(
    new Production(Math.max(made, cityBuild.remaining()), 'HurryWithCitizens')
  );
  noteProgress(cityBuild, game);
  game.extension(cityStrains).forCity(city).hurry(hurryAngerTurns(city, game));

  for (let spent = 0; spent < citizens; spent++) {
    growth.shrink(cityBuild);
  }

  settle(city, game);
  game.engine.emit('city:hurried', city, citizens);

  return true;
};
