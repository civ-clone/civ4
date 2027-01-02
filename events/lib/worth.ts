import {
  advanceFor,
  citiesOf,
  featureCalled,
  goldOf,
  priceOf,
} from './choices';
import { EventEntry } from '../../tables/events';
import { Game } from '@civ-clone/core-game';
import Happening from '../Happening';
import { attitudeOf } from '../../diplomacy/lib/attitude';
import { buildingTable } from '../../buildings/buildingTable';
import { choiceCalled } from '../eventTable';
import { powerOf } from '../../power/lib/power';
import { costOf } from '../../computer-player/lib/means';
import { unitEntry } from '../../unit/unitTable';
import { unitFor } from '../../unit/lib/training';

/** How many turns of something that lasts a computer player counts it as. */
const LASTING = 20;

/** What each is worth a turn in a city, in gold. */
const WORTH: { [kind: string]: number } = {
  commerce: 3,
  culture: 1,
  espionage: 2,
  food: 5,
  gold: 3,
  happy: 8,
  health: 6,
  production: 5,
  research: 3,
};

/** What a specialist who costs nothing is worth a turn. */
const SPECIALIST_WORTH = 12;

/** What those and that which can't be made are counted as costing. */
const PRICELESS = 200;

const sum = (values: number[]): number =>
  values.reduce((total, value) => total + value, 0);

const all = (amounts: { [name: string]: number } | undefined): number =>
  sum(Object.values(amounts ?? {}));

/** What `choice` adds each turn in each city it's felt in. */
const eachTurn = (choice: EventEntry): number =>
  ((choice.happy ?? 0) + all(choice.buildingExtraHappies)) * WORTH.happy +
  ((choice.health ?? 0) + all(choice.buildingExtraHealths)) * WORTH.health +
  all(choice.freeSpecialistCounts) * SPECIALIST_WORTH +
  sum(
    (choice.buildingExtraYields ?? []).map(
      ({ extraYield, yieldType }) => extraYield * WORTH[yieldType.toLowerCase()]
    )
  ) +
  sum(
    (choice.buildingExtraCommerces ?? []).map(
      ({ commerceType, extraCommerce }) =>
        extraCommerce * WORTH[commerceType.toLowerCase()]
    )
  );

/** What it does there once. */
const atOnce = (choice: EventEntry): number =>
  (choice.food ?? 0) +
  (choice.foodPercent ?? 0) / 4 +
  (choice.populationChange ?? 0) * 30 -
  (choice.revoltTurns ?? 0) * 60 -
  (choice.hurryAnger ?? 0) * 60 +
  (choice.happyTurns ?? 0) * 10 +
  (choice.culture ?? 0) / 2;

const unitsWorth = (choice: EventEntry, happening: Happening): number => {
  const unit = happening.unit(),
    worthOf = (cost: number | undefined): number =>
      cost === undefined || cost <= 0 ? PRICELESS : 2 * cost;

  return (
    (choice.unitClass === undefined
      ? 0
      : (choice.numFreeUnits ?? 0) *
        worthOf(unitFor(happening.player(), choice.unitClass)?.entry.cost)) +
    (unit === null
      ? 0
      : (choice.disbandUnit ? -worthOf(unitEntry(unit)?.cost) : 0) +
        2 * (unitEntry(unit)?.combat ?? 0) * (choice.unitExperience ?? 0) -
        10 * (choice.unitImmobileTurns ?? 0)) +
    100 *
      (Object.keys(choice.unitCombatPromotions ?? {}).length +
        Object.keys(choice.unitClassPromotions ?? {}).length)
  );
};

/** What those it has to do with come to think is worth: the more, the better they're liked and the stronger they are. */
const othersWorth = (
  choice: EventEntry,
  happening: Happening,
  game: Game
): number => {
  const player = happening.player(),
    other = happening.other();

  if (other === null) {
    return 0;
  }

  const liking = 5 * attitudeOf(player, other, game),
    religion =
      15 *
      ((choice.convertOwnCities ?? 0) +
        ((choice.convertOtherCities ?? 0) * (liking + 50)) / 150);

  return (
    religion +
    ((liking + 50) * (choice.attitudeModifier ?? 0) * powerOf(other, game)) /
      Math.max(1, powerOf(player, game)) +
    // Gold that somebody else has isn't lost altogether, if they're liked.
    (choice.goldToPlayer
      ? (-liking * sum(goldOf(choice, happening, game))) / 2 / 110
      : 0)
  );
};

/** What the choice the tables call `key` is worth to a computer player, as near as it can tell, with all that may come of it. */
export const worthOf = (
  key: string,
  happening: Happening,
  game: Game
): number => {
  const choice = choiceCalled(key),
    player = happening.player(),
    cities = citiesOf(choice, happening, game).length,
    advance = advanceFor(choice, happening, game),
    building = buildingTable.find(
      ({ kind }) => kind.key === choice.buildingClass
    );

  return (
    // What they're like, which is as much as the tables leave to chance.
    Math.floor(game.rng() * choice.aiValue) +
    sum(goldOf(choice, happening, game)) / 2 +
    (choice.espionagePoints ?? 0) +
    (advance === null
      ? 0
      : (priceOf(advance, player, game) * (choice.techPercent ?? 0)) / 100) +
    unitsWorth(choice, happening) +
    (choice.buildingChange ?? 0) * 2 * (building?.entry.cost ?? 0) +
    (!choice.pickCity && choice.pickOtherPlayerCity
      ? 0
      : cities * (atOnce(choice) + LASTING * eachTurn(choice))) +
    // What grows somewhere is good for those about it, or bad for them.
    (choice.featureChange ?? 0) *
      (featureCalled(choice.featureType)?.entry.healthPercent ?? 0) +
    30 * (choice.improvementChange ?? 0) +
    10 * (choice.routeChange ?? 0) +
    LASTING *
      sum(
        Object.entries(choice.plotExtraYields ?? {}).map(
          ([kind, amount]) => amount * WORTH[kind.toLowerCase()]
        )
      ) +
    LASTING * (choice.freeUnitSupport ?? 0) -
    (LASTING * (choice.inflationMod ?? 0) * costOf(player, game)) / 100 +
    LASTING * (choice.spaceProductionMod ?? 0) +
    (choice.bonusRevealed === undefined ? 0 : PRICELESS) +
    othersWorth(choice, happening, game) +
    sum(
      Object.entries(choice.additionalEvents ?? {}).map(
        ([further, percent]) =>
          (percent * worthOf(further, happening, game)) / 100
      )
    )
  );
};

/** What a computer player does about `happening`, of `choices`. */
export const bestOf = (
  choices: string[],
  happening: Happening,
  game: Game
): string | null =>
  choices
    .map((key): [string | null, number] => [key, worthOf(key, happening, game)])
    .reduce((best, each) => (each[1] > best[1] ? each : best), [
      null,
      -Infinity,
    ] as [string | null, number])[0];
