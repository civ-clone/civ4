import {
  HAPPY,
  HAPPY_TURNS,
  buildingFortunes,
  fortuneOf,
} from '../../events/Fortune';
import { isVassal, vassalsOf } from '../../vassals/lib/vassals';
import { civicAnger } from '../../civics/lib/anger';
import { religiousAnger } from '../../religion/lib/anger';
import { religionsIn, stateReligionOf } from '../../religion/lib/religions';
import { civicTotal, fromCivics } from '../../civics/lib/civics';
import { worldSizeOf } from '../../world/lib/worldSize';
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
import { sufferedBy } from '../../espionage/CitySabotage';
import { unitEntry } from '../../unit/unitTable';
import { warAnger } from '../../war-weariness/lib/anger';
import { workingIn } from '../../buildings/lib/buildings';
import { Cause, added, learnt } from '../../city/lib/causes';

/** How many there are in `city` whom its people feel the safer for. */
const guardsOf = (city: City, game: Game): number =>
  game.units
    .getByTile(city.tile())
    .filter(
      (unit) =>
        unit.player() === city.player() && unitEntry(unit)?.militaryHappiness
    ).length;

/** Whether `city` is one of its player's largest, of as many as the world has room for: of two as large, the older is. */
const isAmongLargest = (city: City, game: Game): boolean => {
  const sizeOf = (each: City): number => game.cityGrowth.getByCity(each).size(),
    size = sizeOf(city),
    all = game.cities.getByPlayer(city.player()),
    place = all.indexOf(city);

  return (
    all.filter(
      (other, index) =>
        sizeOf(other) > size || (sizeOf(other) === size && index < place)
    ).length < worldSizeOf(game.landMasses).targetNumCities
  );
};

/** What makes `city`'s people unhappy in proportion to how many they are: in thousandths of them. */
export const angerOf = (city: City, game: Game): Cause[] => {
  const isGuarded = guardsOf(city, game) > 0;

  return [
    // One each, and a little over, which only tells in a city of hundreds.
    [defines.PERCENT_ANGER_DIVISOR + 1, 'people'],
    ...(isGuarded
      ? []
      : ([[defines.NO_MILITARY_PERCENT_ANGER, 'no-garrison']] as Cause[])),
    [cultureAnger(city, game), 'foreign-culture'],
    [religiousAnger(city, game), 'religious-war'],
    [warAnger(city, game), 'war-weariness'],
    ...civicAnger(city, game),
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
    state = stateReligionOf(player, game),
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
      [-sufferedBy(city, game).unhappy, 'stirred-up'],
      // What has befallen them, for good or for a while.
      [fortuneOf(city, HAPPY, game) + fortuneOf(player, HAPPY, game), 'event'],
      [
        fortuneOf(city, HAPPY_TURNS, game) > 0 ? defines.TEMP_HAPPY : 0,
        'good-times',
      ],
      [vassalsOf(player, game).length * defines.VASSAL_HAPPINESS, 'vassals'],
      [isVassal(player, game) ? -defines.VASSAL_HAPPINESS : 0, 'master'],
      [levelOf(player, game.difficulty, game.clients).happyBonus, 'difficulty'],
      ...fromTraits(player, ({ happiness }) => happiness).map(
        ([source, amount]): Cause => [amount, source]
      ),
      ...fromCivics(
        player,
        ({ happyPerMilitaryUnit }) => happyPerMilitaryUnit,
        game
      ).map(
        ([source, amount]): Cause => [amount * guardsOf(city, game), source]
      ),
      ...(isAmongLargest(city, game)
        ? fromCivics(
            player,
            ({ largestCityHappiness }) => largestCityHappiness,
            game
          ).map(([source, amount]): Cause => [amount, source])
        : []),
      ...working.flatMap(({ kind }) =>
        fromCivics(
          player,
          ({ buildingHappinessChanges }) =>
            buildingHappinessChanges?.[kind.key],
          game
        ).map(([source, amount]): Cause => [amount, source])
      ),
      ...religionsIn(city, game).map(
        (known): Cause => [
          known === state
            ? defines.INITIAL_STATE_RELIGION_HAPPINESS
            : defines.INITIAL_NON_STATE_RELIGION_HAPPINESS +
              civicTotal(
                player,
                ({ nonStateReligionHappiness }) => nonStateReligionHappiness,
                game
              ),
          known.entry.key,
        ]
      ),
      ...learnt(player, 'happiness', game),
      ...bonuses
        .filter(({ key }) => resources.has(key))
        .map(({ happiness, key }): Cause => [happiness ?? 0, key]),
      ...working.flatMap(({ building, kind }) =>
        [city, player]
          .flatMap((of) => buildingFortunes(of, kind.key, game))
          .filter(([name]) => name === HAPPY)
          .map(([, amount]): Cause => [amount, building.name])
      ),
      ...working.flatMap(({ building, entry }): Cause[] => [
        [
          (entry.happiness ?? 0) +
            (state !== null && entry.religionType === state.entry.key
              ? entry.stateReligionHappiness ?? 0
              : 0) +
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
