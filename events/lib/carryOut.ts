import FeatureCleared from '../../improvements/Rules/FeatureCleared';
import {
  BUILDING,
  FREE_UNITS,
  HAPPY,
  HAPPY_TURNS,
  HEALTH,
  HELD_UNTIL,
  INFLATION,
  PROMOTION,
  REVEALED,
  SPACE,
  SPECIALIST,
  YIELD,
  fortuneOf,
  fortunes,
} from '../Fortune';
import Happening, { happenings } from '../Happening';
import {
  advanceFor,
  citiesOf,
  cityOf,
  featureCalled,
  goldOf,
  improvementCalled,
  mayChoose,
  priceOf,
  unconverted,
} from './choices';
import { choiceCalled, eventCalled, eventTable } from '../eventTable';
import { featureEntry } from '../../world/terrainTable';
import { isSomewhere, oneOf } from './scene';
import {
  knownImprovement,
  knownRoute,
  routeTable,
} from '../../improvements/improvementTable';
import City from '@civ-clone/core-city/City';
import { EventEntry } from '../../tables/events';
import { Food } from '../../world/Yields';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../city/Yields';
import { Palace } from '../../buildings/Buildings';
import Player from '@civ-clone/core-player/Player';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import { addJoined } from '@civ-clone/core-great-person/greatPeople';
import { buildingsIn } from '../../buildings/lib/buildings';
import { capitalOf } from '@civ-clone/base-city-improvement-rules/lib/capitalChanged';
import { cityStrains } from '@civ-clone/base-city-strain/CityStrain';
import { cityTempers } from '../../culture/CityTemper';
import { currentWorld } from '../../world/lib/currentWorld';
import { cultureStores } from '@civ-clone/base-yield-culture/CultureStore';
import { dossiers } from '../../espionage/Dossier';
import { findOut } from '../../science/lib/progress';
import { forgetYields } from '../../world/lib/forgetYields';
import {
  experienceDependencies,
  gainExperience,
} from '@civ-clone/base-unit-experience/experience';
import { giveReligion } from '../../religion/lib/spread';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import { greatPeopleTable } from '../../great-people/greatPeopleTable';
import { hurryAngerTurns } from '../../civics/lib/hurry';
import { promotionOf } from '../../promotions/promotionTable';
import { religionCalled } from '../../religion/religionTable';
import { remember } from '@civ-clone/base-attitude/memory';
import { settle } from '../../happiness/lib/settle';
import { spawnUnits } from '@civ-clone/base-player/lib/spawnUnits';
import { unitEntry } from '../../unit/unitTable';
import { unitFor } from '../../unit/lib/training';
import { worstEnemyOf } from '../../diplomacy/lib/attitude';

/** What's called among what research was found out. */
const EVENT = 'event';

const pay = (choice: EventEntry, happening: Happening, game: Game): number => {
  const [least, most] = goldOf(choice, happening, game),
    gold = least + Math.floor(game.rng() * (most - least + 1)),
    give = (player: Player, amount: number): void => {
      const treasury = game.playerTreasuries.getByPlayerAndType(player, Gold);

      // Less, where it has turned out dearer than they've gold for.
      treasury.set(Math.max(0, treasury.value() + amount));
    },
    other = happening.other();

  if (gold !== 0) {
    give(happening.player(), gold);

    if (choice.goldToPlayer && other !== null) {
      give(other, -gold);
    }
  }

  return gold;
};

const learn = (choice: EventEntry, happening: Happening, game: Game): void => {
  const advance = advanceFor(choice, happening, game),
    player = happening.player(),
    { techPercent = 0 } = choice;

  if (advance === null || techPercent === 0) {
    return;
  }

  const amount = Math.floor(
    (priceOf(advance, player, game) * Math.abs(techPercent)) / 100
  );

  if (techPercent > 0) {
    findOut(player, advance, amount, game, EVENT);

    return;
  }

  // Only what they're at is ever lost, and no more of it than they have.
  const progress = game.playerResearch.getByPlayer(player).progress();

  progress.set(Math.max(0, progress.value() - amount));
};

/** What's told of how much of each thing a class of building does besides, by the name it's kept under. */
const buildingMarks = (
  choice: EventEntry
): [name: string, amount: number][] => [
  ...(choice.buildingExtraYields ?? []).map(
    ({ buildingClass, extraYield, yieldType }): [string, number] => [
      `${BUILDING}${buildingClass}:${yieldType.toLowerCase()}`,
      extraYield,
    ]
  ),
  ...(choice.buildingExtraCommerces ?? []).map(
    ({ buildingClass, commerceType, extraCommerce }): [string, number] => [
      `${BUILDING}${buildingClass}:${commerceType.toLowerCase()}`,
      extraCommerce,
    ]
  ),
];

const moodMarks = (choice: EventEntry): [name: string, amount: number][] => [
  [HAPPY, choice.happy ?? 0],
  [HEALTH, choice.health ?? 0],
  ...Object.entries(choice.buildingExtraHappies ?? {}).map(
    ([kind, amount]): [string, number] => [
      `${BUILDING}${kind}:${HAPPY}`,
      amount,
    ]
  ),
  ...Object.entries(choice.buildingExtraHealths ?? {}).map(
    ([kind, amount]): [string, number] => [
      `${BUILDING}${kind}:${HEALTH}`,
      amount,
    ]
  ),
];

/** What `choice` does in one of the cities it's felt in, if they aren't all its player's. */
const changeCity = (choice: EventEntry, city: City, game: Game): void => {
  const growth = game.cityGrowth.getByCity(city),
    {
      culture = 0,
      food = 0,
      foodPercent = 0,
      hurryAnger = 0,
      happyTurns = 0,
      populationChange = 0,
      revoltTurns = 0,
    } = choice,
    had = growth.progress().value(),
    eaten = food + Math.trunc((had * foodPercent) / 100),
    marks = game.extension(fortunes);

  if (hurryAnger > 0) {
    game
      .extension(cityStrains)
      .forCity(city)
      .hurry(hurryAnger * hurryAngerTurns(city, game));
  }

  marks.add(city, HAPPY_TURNS, happyTurns);
  buildingMarks(choice).forEach(([name, amount]) =>
    marks.add(city, name, amount)
  );

  if (eaten !== 0) {
    growth.add(new Food(Math.max(-had, eaten), EVENT));
  }

  if (growth.size() + populationChange > 0) {
    for (let left = Math.abs(populationChange); left > 0; left--) {
      populationChange > 0 ? growth.grow(EVENT) : growth.shrink(EVENT);
    }
  }

  if (revoltTurns > 0) {
    const temper = game.extension(cityTempers).forCity(city);

    temper.setUnrest(temper.unrest() + revoltTurns);
  }

  if (culture > 0) {
    game.extension(cultureStores).forCity(city).add(culture);
  }
};

/** And what it does only where it's one city that it's felt in. */
const changeOne = (choice: EventEntry, city: City, game: Game): void => {
  const marks = game.extension(fortunes);

  [
    ...moodMarks(choice),
    [SPACE, choice.spaceProductionMod ?? 0] as [string, number],
  ].forEach(([name, amount]) => marks.add(city, name, amount));

  Object.entries(choice.freeSpecialistCounts ?? {}).forEach(
    ([kind, count]): void => {
      const great = greatPeopleTable.find(
        ({ settled }) => settled.key === kind
      );

      if (great === undefined) {
        marks.add(city, `${SPECIALIST}${kind}`, count);

        return;
      }

      // As those are who have settled there.
      for (let left = count; left > 0; left--) {
        addJoined(city, great.kind, game);
      }
    }
  );

  if ((choice.buildingChange ?? 0) < 0) {
    const lost = buildingsIn(city, game).find(
      ({ kind }) => kind.key === choice.buildingClass
    );

    game.cityImprovements
      .getByCity(city)
      .find((building) => building instanceof lost!.building)
      ?.destroy();
  }
};

const changeEverywhere = (
  choice: EventEntry,
  player: Player,
  game: Game
): void =>
  [
    ...moodMarks(choice),
    [SPACE, choice.spaceProductionMod ?? 0] as [string, number],
  ].forEach(([name, amount]) =>
    game.extension(fortunes).add(player, name, amount)
  );

const changeTile = (
  choice: EventEntry,
  happening: Happening,
  game: Game
): void => {
  const tile = happening.tile();

  if (tile === null || !isSomewhere(eventCalled(happening.event()))) {
    return;
  }

  const {
      featureChange = 0,
      featureType,
      improvementChange = 0,
      improvementType,
      plotExtraYields = {},
      routeChange = 0,
      routeType,
    } = choice,
    take = (isOne: typeof knownImprovement | typeof knownRoute): void =>
      game.tileImprovements
        .getByTile(tile)
        .filter((each) => isOne(each) !== null)
        .forEach((each) => game.rules.process(Removed, tile, each));

  if (featureChange > 0) {
    const { feature } = featureCalled(featureType)!;

    game.terrainFeatures.register(new feature(tile.terrain()));
  } else if (featureChange < 0) {
    // Lost to nobody's gain, along with whatever's made of it.
    game.terrainFeatures
      .getByTerrain(tile.terrain())
      .forEach((feature): void => {
        const key = featureEntry(feature)?.key;

        if (key !== undefined) {
          game.rules.process(FeatureCleared, tile, key, null);
        }
      });
  }

  if (improvementChange > 0) {
    new (improvementCalled(improvementType)!.improvement)(tile, game.rules);
  } else if (improvementChange < 0) {
    take(knownImprovement);
  }

  if (routeChange > 0) {
    const { improvement } = routeTable.find(
      ({ entry }) => entry.key === routeType
    )!;

    if (
      !game.tileImprovements
        .getByTile(tile)
        .some((each) => each instanceof improvement)
    ) {
      new improvement(tile, game.rules);
    }
  } else if (routeChange < 0) {
    take(knownRoute);
  }

  Object.entries(plotExtraYields).forEach(([kind, amount]) =>
    game.extension(fortunes).add(tile, `${YIELD}${kind.toLowerCase()}`, amount)
  );
  forgetYields(game, tile);
};

const changeUnits = (
  choice: EventEntry,
  happening: Happening,
  game: Game
): void => {
  const player = happening.player(),
    unit = happening.unit(),
    {
      disbandUnit,
      numFreeUnits = 0,
      unitClass,
      unitExperience = 0,
      unitImmobileTurns = 0,
    } = choice,
    given = [
      ...Object.entries(choice.unitCombatPromotions ?? {}).map(
        ([kind, key]) => ({ isIt: 'combatType' as const, key, kind })
      ),
      ...Object.entries(choice.unitClassPromotions ?? {}).map(
        ([kind, key]) => ({ isIt: 'class' as const, key, kind })
      ),
    ];

  if (unitClass !== undefined) {
    const where =
      cityOf(choice, happening) ??
      capitalOf(player, Palace, game.cityImprovements);

    if (where !== null) {
      spawnUnits(
        player,
        where.tile(),
        Array.from(
          { length: numFreeUnits },
          () => unitFor(player, unitClass)!.unit
        ),
        game.rules
      );
    }
  }

  // Those they have, and those they come to.
  given.forEach(({ isIt, key, kind }): void => {
    game.extension(fortunes).add(player, `${PROMOTION}${kind}:${key}`, 1);
    game.units
      .getByPlayer(player)
      .filter((each) => unitEntry(each)?.[isIt] === kind)
      .forEach((each) =>
        grantPromotion(each, promotionOf(key), 'event', {
          ruleRegistry: game.rules,
          unitImprovementRegistry: game.unitImprovements,
        })
      );
  });

  if (unit === null || unit.destroyed()) {
    return;
  }

  if (unitExperience > 0) {
    unit.setDamage(0);
    gainExperience(
      unit,
      unitExperience,
      'event',
      experienceDependencies(game),
      { modified: false }
    );
  }

  if (unitImmobileTurns > 0) {
    // Held twice, it's until the later of the two.
    game
      .extension(fortunes)
      .add(
        unit,
        HELD_UNTIL,
        Math.max(
          0,
          game.turn.value() +
            unitImmobileTurns -
            fortuneOf(unit, HELD_UNTIL, game)
        )
      );
    unit.moves().set(0);
  }

  if (disbandUnit) {
    unit.destroy();
  }
};

/** What players come to think of each other. */
const changeMinds = (
  choice: EventEntry,
  happening: Happening,
  game: Game
): void => {
  const player = happening.player(),
    other = happening.other(),
    { attitudeModifier, ourAttitudeModifier, theirEnemyAttitudeModifier } =
      choice,
    think = (
      holder: Player,
      toward: Player,
      amount: number | undefined
    ): void => {
      if (amount) {
        remember(
          game,
          holder,
          toward,
          amount > 0 ? 'EventGoodToUs' : 'EventBadToUs',
          Math.abs(amount)
        );
      }
    };

  if (other === null) {
    return;
  }

  think(player, other, ourAttitudeModifier);
  think(other, player, attitudeModifier);

  const enemy =
    theirEnemyAttitudeModifier === undefined ? null : worstEnemyOf(other, game);

  if (enemy !== null && enemy !== player) {
    think(enemy, player, theirEnemyAttitudeModifier);
    think(player, enemy, theirEnemyAttitudeModifier);
  }
};

const convert = (
  choice: EventEntry,
  happening: Happening,
  game: Game
): void => {
  const { convertOtherCities = 0, convertOwnCities = 0 } = choice;

  (
    [
      [happening.player(), convertOwnCities],
      [happening.other(), convertOtherCities],
    ] as [Player | null, number][]
  ).forEach(([player, count]): void => {
    if (count === 0) {
      return;
    }

    const cities = unconverted(player, choice, happening, game);

    for (let left = count; left > 0 && cities.length > 0; left--) {
      const city = oneOf(cities, game)!;

      cities.splice(cities.indexOf(city), 1);
      giveReligion(city, religionCalled(happening.religion()!), game);
    }
  });
};

/**
 * Does all that the choice the tables call `key` does about `happening`, and then whatever may come of it. The engine
 *  emits `event:chosen` with the happening, the choice, the gold it came to, whether it only came of another, and
 *  whether a person was asked and chose it.
 */
const carryOut = (
  key: string,
  happening: Happening,
  game: Game,
  isFurther: boolean,
  isAsked: boolean
): void => {
  const choice = choiceCalled(key),
    player = happening.player(),
    other = happening.other(),
    { espionagePoints = 0, freeUnitSupport = 0, inflationMod = 0 } = choice,
    cities = citiesOf(choice, happening, game),
    city = cityOf(choice, happening),
    learnt = advanceFor(choice, happening, game),
    gold = pay(choice, happening, game);

  if (espionagePoints !== 0 && other !== null) {
    const dossier = game.extension(dossiers).open(player, other);

    espionagePoints > 0
      ? dossier.gain(espionagePoints)
      : dossier.spend(-espionagePoints);
  }

  learn(choice, happening, game);
  game.extension(fortunes).add(player, INFLATION, inflationMod);
  game.extension(fortunes).add(player, FREE_UNITS, freeUnitSupport);

  if (choice.bonusRevealed !== undefined) {
    game
      .extension(fortunes)
      .add(player, `${REVEALED}${choice.bonusRevealed}`, 1);
    forgetYields(game, ...(currentWorld(game.landMasses)?.entries() ?? []));
  }

  cities.forEach((each) => changeCity(choice, each, game));

  if (city) {
    changeOne(choice, city, game);
  } else {
    changeEverywhere(choice, player, game);
  }

  changeTile(choice, happening, game);
  changeUnits(choice, happening, game);
  convert(choice, happening, game);
  changeMinds(choice, happening, game);

  game.cities.getByPlayer(player).forEach((each) => settle(each, game));

  if (choice.pickOtherPlayerCity && city) {
    settle(city, game);
  }

  game.engine.emit('event:chosen', happening, key, {
    gold,
    isAsked,
    isFurther,
    learnt,
  });

  Object.entries(choice.additionalEvents ?? {}).forEach(
    ([further, percent]) => {
      if (
        mayChoose(further, happening, game) &&
        Math.floor(game.rng() * 100) < percent
      ) {
        carryOut(further, happening, game, true, false);
      }
    }
  );

  // What goes on happening where it did, unless that was the end of it.
  if (Math.floor(game.rng() * 100) >= (choice.clearEvents?.[key] ?? 0)) {
    eventTable
      .filter(({ prereqEvents }) => prereqEvents?.includes(key))
      .forEach((event) =>
        game.extension(happenings).register(
          new Happening(event.key, player, game.turn.value() + 1, {
            building: null,
            city: happening.city(),
            other: null,
            otherCity: null,
            religion: null,
            tile: happening.tile(),
            unit: null,
          })
        )
      );
  }
};

export const choose = (
  key: string,
  happening: Happening,
  game: Game,
  isAsked: boolean = false
): void => carryOut(key, happening, game, false, isAsked);

export default choose;
