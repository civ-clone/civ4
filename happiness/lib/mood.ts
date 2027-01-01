import City from '@civ-clone/core-city/City';
import { Culture } from '../../trade-rate/TradeRates';
import { Game } from '@civ-clone/core-game';
import { byTrait, fromTraits } from '../../civilizations/lib/traits';
import { bonuses } from '../../tables/bonuses';
import { cultureAnger } from '../../culture/lib/anger';
import { defines } from '../../tables/defines';
import { knownImprovement } from '../../improvements/improvementTable';
import { levelOf } from '../../difficulty/level';
import { resourcesOf } from '../../network/lib/resources';
import { unitEntry } from '../../unit/unitTable';
import { workingIn } from '../../buildings/lib/buildings';
import { Cause, added, learnt } from '../../city/lib/causes';

/** What makes `city`'s people unhappy in proportion to how many they are: in thousandths of them. */
const angerOf = (city: City, game: Game): Cause[] => {
  const isGuarded = game.units
    .getByTile(city.tile())
    .some(
      (unit) =>
        unit.player() === city.player() && unitEntry(unit)?.militaryHappiness
    );

  return [
    // One each, and a little over, which only tells in a city of hundreds.
    [defines.PERCENT_ANGER_DIVISOR + 1, 'people'],
    ...(isGuarded
      ? []
      : ([[defines.NO_MILITARY_PERCENT_ANGER, 'no-garrison']] as Cause[])),
    [cultureAnger(city, game), 'foreign-culture'],
  ];
};

/**
 * What makes `city` happy, or unhappy where it's below nothing. What its people are unhappy about by how many they are
 *  comes to a whole number once it's all added up.
 */
export const moodOf = (city: City, game: Game): Cause[] => {
  const size = game.cityGrowth.getByCity(city).size(),
    player = city.player(),
    working = workingIn(city, game),
    resources = resourcesOf(city, game),
    culture = game.playerTradeRates.getByPlayer(player).get(Culture).value(),
    here = game.landMasses.getByTile(city.tile()),
    anger = angerOf(city, game),
    angryUpTo = (count: number): number =>
      Math.floor(
        (added(anger.slice(0, count)) * size) / defines.PERCENT_ANGER_DIVISOR
      ),
    causes: Cause[] = [
      ...anger.map(
        ([, source], index): Cause => [
          angryUpTo(index) - angryUpTo(index + 1),
          source,
        ]
      ),
      [levelOf(player, game.difficulty, game.clients).happyBonus, 'difficulty'],
      ...fromTraits(player, ({ happiness }) => happiness).map(
        ([source, amount]): Cause => [amount, source]
      ),
      ...learnt(player, 'happiness', game),
      ...bonuses
        .filter(({ key }) => resources.has(key))
        .map(({ happiness, key }): Cause => [happiness ?? 0, key]),
      ...working.flatMap(({ building, entry }): Cause[] => [
        [
          (entry.happiness ?? 0) +
            byTrait(player, entry.happinessTraits).reduce(
              (total, [, amount]) => total + amount,
              0
            ) +
            Math.floor(
              ((entry.commerceHappinesses?.culture ?? 0) * culture) / 100
            ),
          building.name,
        ],
        ...Object.entries(entry.bonusHappinessChanges ?? {})
          .filter(([key]) => resources.has(key))
          .map(([, amount]): Cause => [amount, building.name]),
      ]),
      // A wonder that's felt wherever its player has a city on the same land.
      ...game.cities
        .getByPlayer(player)
        .filter((other) => game.landMasses.getByTile(other.tile()) === here)
        .flatMap((other) => workingIn(other, game))
        .map(
          ({ building, entry }): Cause => [
            entry.areaHappiness ?? 0,
            building.name,
          ]
        ),
      ...city
        .tiles()
        .entries()
        .flatMap((tile) => game.tileImprovements.getByTile(tile))
        .map(
          (improvement): Cause => [
            knownImprovement(improvement)?.entry.happiness ?? 0,
            improvement.constructor.name,
          ]
        ),
    ];

  return causes.filter(
    ([amount]) =>
      amount > 0 ||
      (amount < 0 && !working.some(({ entry }) => entry.noUnhappiness))
  );
};

export default moodOf;
