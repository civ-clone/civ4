import { HEALTH, buildingFortunes, fortuneOf } from '../../events/Fortune';
import { Cause, learnt } from '../../city/lib/causes';
import { hasCleanPower, hasPower } from '../../city/lib/power';
import { fromCivics } from '../../civics/lib/civics';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { fromTraits } from '../../civilizations/lib/traits';
import { bonuses } from '../../tables/bonuses';
import { defines } from '../../tables/defines';
import { featureEntry } from '../../world/terrainTable';
import { hasFreshWater } from '../../world/lib/freshWater';
import { levelOf } from '../../difficulty/level';
import { resourcesOf } from '../../network/lib/resources';
import { sufferedBy } from '../../espionage/CitySabotage';
import { workingFor, workingIn } from '../../buildings/lib/buildings';

/** What keeps `city`'s people well, or makes them ill where it's below nothing. */
export const healthOf = (city: City, game: Game): Cause[] => {
  const player = city.player(),
    working = workingIn(city, game),
    resources = resourcesOf(city, game),
    // By the tile, in hundredths, which come to a whole number once they're added up: the good apart from the bad.
    growing = city
      .tiles()
      .entries()
      .flatMap((tile) => game.terrainFeatures.getByTerrain(tile.terrain()))
      .map((feature) => featureEntry(feature)?.healthPercent ?? 0),
    grown = (isGood: boolean): number =>
      Math.trunc(
        growing
          .filter((percent) => percent > 0 === isGood)
          .reduce((total, percent) => total + percent, 0) / 100
      ),
    isPowered = hasPower(city, game),
    onlyGood = working.some(({ entry }) => entry.buildingOnlyHealthy),
    buildings: Cause[] = [
      ...working.flatMap(({ building, kind }) =>
        [city, player]
          .flatMap((of) => buildingFortunes(of, kind.key, game))
          .filter(([name]) => name === HEALTH)
          .map(([, amount]): Cause => [amount, building.name])
      ),
      ...working.map(
        ({ building, entry }): Cause => [entry.health ?? 0, building.name]
      ),
      ...workingFor(player, game).map(
        ({ building, entry }): Cause => [entry.globalHealth ?? 0, building.name]
      ),
    ],
    causes: Cause[] = [
      [
        working.some(({ entry }) => entry.noUnhealthyPopulation)
          ? 0
          : -game.cityGrowth.getByCity(city).size(),
        'people',
      ],
      [
        hasFreshWater(city.tile(), game.terrainFeatures)
          ? defines.FRESH_WATER_HEALTH_CHANGE
          : 0,
        'fresh-water',
      ],
      [-sufferedBy(city, game).ill, 'poisoned-water'],
      [
        fortuneOf(city, HEALTH, game) + fortuneOf(player, HEALTH, game),
        'event',
      ],
      [grown(true), 'land'],
      [grown(false), 'land'],
      [isPowered ? defines.POWER_HEALTH_CHANGE : 0, 'power'],
      [
        isPowered && !hasCleanPower(city, game)
          ? defines.DIRTY_POWER_HEALTH_CHANGE
          : 0,
        'dirty-power',
      ],
      [
        levelOf(player, game.difficulty, game.clients).healthBonus,
        'difficulty',
      ],
      ...fromTraits(player, ({ health }) => health).map(
        ([source, amount]): Cause => [amount, source]
      ),
      ...fromCivics(player, ({ extraHealth }) => extraHealth, game).map(
        ([source, amount]): Cause => [amount, source]
      ),
      ...working.flatMap(({ kind }) =>
        fromCivics(
          player,
          ({ buildingHealthChanges }) => buildingHealthChanges?.[kind.key],
          game
        ).map(([source, amount]): Cause => [amount, source])
      ),
      ...learnt(player, 'health', game),
      ...bonuses
        .filter(({ key }) => resources.has(key))
        .map(({ health, key }): Cause => [health ?? 0, key]),
      ...working.flatMap(({ building, entry }) =>
        Object.entries(entry.bonusHealthChanges ?? {})
          .filter(([key]) => resources.has(key))
          .map(([, amount]): Cause => [amount, building.name])
      ),
      ...buildings.filter(([amount]) => amount > 0 || !onlyGood),
    ];

  return causes.filter(([amount]) => amount !== 0);
};

export default healthOf;
