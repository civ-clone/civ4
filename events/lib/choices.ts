import { EventEntry } from '../../tables/events';
import { canHave, growingOn } from '../../improvements/lib/canHave';
import { choiceCalled, eventCalled } from '../eventTable';
import { featureTable, suits } from '../../world/terrainTable';
import {
  improvementTable,
  knownImprovement,
  knownRoute,
} from '../../improvements/improvementTable';
import { isRevealed } from '../../resources/lib/resourceOn';
import { leftOf } from '../../science/lib/progress';
import { religionsIn } from '../../religion/lib/religions';
import Advance from '@civ-clone/core-science/Advance';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../city/Yields';
import Happening from '../Happening';
import Player from '@civ-clone/core-player/Player';
import {
  advanceOf,
  advanceTable,
  knownAdvance,
} from '../../science/advanceTable';
import { buildingsIn } from '../../buildings/lib/buildings';
import {
  canGainExperience,
  experienceDependencies,
} from '@civ-clone/base-unit-experience/experience';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { commerceOf } from '../../computer-player/lib/means';
import { cultureOf } from '../../culture/lib/cityCulture';
import { inflationFor } from '../../treasury/lib/costs';
import { isHuman } from '@civ-clone/base-difficulty/lib/isHuman';
import { isSomewhere } from './scene';
import { pointsAgainst } from '../../espionage/lib/points';
import { researchCost } from '../../science/lib/cost';
import { resourceTable } from '../../resources/resourceTable';
import { unitFor } from '../../unit/lib/training';
import { worstEnemyOf } from '../../diplomacy/lib/attitude';

const isTheirs = (city: City | null, player: Player | null): city is City =>
  city !== null && !city.destroyed() && city.player() === player;

/** The one city that `choice` is felt in, or nothing where it's felt by all its player has: `undefined` if that city's gone. */
export const cityOf = (
  { pickCity, pickOtherPlayerCity }: EventEntry,
  happening: Happening
): City | null | undefined => {
  const [city, player] = pickCity
    ? [happening.city(), happening.player()]
    : [happening.otherCity(), happening.other()];

  return !pickCity && !pickOtherPlayerCity
    ? null
    : isTheirs(city, player)
    ? city
    : undefined;
};

/** The cities `choice` is felt in. */
export const citiesOf = (
  choice: EventEntry,
  happening: Happening,
  game: Game
): City[] => {
  const city = cityOf(choice, happening);

  return city === undefined
    ? []
    : city === null
    ? game.cities.getByPlayer(happening.player())
    : [city];
};

/** Whether `player` could find out, or lose, what `choice` says of `advance`. */
const mayFind = (
  advance: typeof Advance,
  choice: EventEntry,
  happening: Happening,
  game: Game
): boolean => {
  const player = happening.player(),
    other = happening.other(),
    research = game.playerResearch.getByPlayer(player);

  return (
    research.available().includes(advance) &&
    ((choice.techPercent ?? 0) >= 0 ||
      (research.researching() === advance &&
        research.progress().value() > 0)) &&
    // Not what they'd know in a turn or two, were all their commerce to go to it.
    leftOf(player, advance, game) / Math.max(1, commerceOf(player, game)) >=
      (choice.techMinTurnsLeft ?? 0) &&
    (other === null ||
      game.playerResearch.getByPlayer(other).completed(advance))
  );
};

/** What `choice` has its player find out something of: what it names, or else what they're at, or the most in its line. */
export const advanceFor = (
  choice: EventEntry,
  happening: Happening,
  game: Game
): typeof Advance | null => {
  const { tech, techCostPercent, techFlavors, techPercent } = choice;

  if (techPercent === undefined && techCostPercent === undefined) {
    return null;
  }

  if (tech !== undefined || techFlavors === undefined) {
    const advance =
      tech !== undefined
        ? advanceOf(tech)
        : game.playerResearch.getByPlayer(happening.player()).researching();

    return advance !== null && mayFind(advance, choice, happening, game)
      ? advance
      : null;
  }

  return advanceTable
    .filter(({ advance }) => mayFind(advance, choice, happening, game))
    .map(({ advance, entry }): [typeof Advance, number] => [
      advance,
      Object.entries(techFlavors).reduce(
        (total, [flavor, weight]) =>
          total + weight * (entry.flavors[flavor] ?? 0),
        0
      ),
    ])
    .reduce<[typeof Advance | null, number]>(
      (best, each) => (each[1] > best[1] ? each : best),
      [null, 0]
    )[0];
};

/** What an advance costs `player`. */
export const priceOf = (
  advance: typeof Advance,
  player: Player,
  game: Game
): number =>
  knownAdvance(advance) === undefined
    ? 0
    : researchCost(advance, game.playerResearch.getByPlayer(player), game);

/** The least and the most gold `choice` brings its player, or costs them where it's below nothing. */
export const goldOf = (
  choice: EventEntry,
  happening: Happening,
  game: Game
): [least: number, most: number] => {
  const player = happening.player(),
    { gold = 0, randomGold = 0, techCostPercent = 0 } = choice,
    advance = techCostPercent > 0 ? advanceFor(choice, happening, game) : null,
    fee =
      advance === null
        ? 0
        : Math.trunc((techCostPercent * priceOf(advance, player, game)) / 100),
    now = (amount: number): number =>
      Math.trunc(
        (amount * Math.max(0, 100 + inflationFor(player, game))) / 100
      ) - fee,
    [one, other] = [now(gold), now(gold + randomGold)];

  return [Math.min(one, other), Math.max(one, other)];
};

const treasuryOf = (player: Player, game: Game): number =>
  game.playerTreasuries.getByPlayerAndType(player, Gold).value();

const canPay = (
  choice: EventEntry,
  happening: Happening,
  game: Game
): boolean => {
  const [least] = goldOf(choice, happening, game),
    other = happening.other();

  return least < 0
    ? treasuryOf(happening.player(), game) >= -least
    : !choice.goldToPlayer ||
        other === null ||
        treasuryOf(other, game) >= least;
};

/** The cities of `player` that the religion `happening` is about would be new to, where `choice` takes it. */
export const unconverted = (
  player: Player | null,
  { maxNumReligions = Infinity }: EventEntry,
  happening: Happening,
  game: Game
): City[] =>
  player === null || happening.religion() === null
    ? []
    : game.cities.getByPlayer(player).filter((city) => {
        const there = religionsIn(city, game);

        return (
          there.length <= maxNumReligions &&
          there.every(({ entry }) => entry.key !== happening.religion())
        );
      });

const fitsCity = (
  choice: EventEntry,
  happening: Happening,
  game: Game
): boolean => {
  const city = cityOf(choice, happening);

  if (city === null) {
    return true;
  }

  return (
    city !== undefined &&
    (choice.food ?? 0) +
      Math.floor(
        ((100 + (choice.foodPercent ?? 0)) *
          game.cityGrowth.getByCity(city).progress().value()) /
          100
      ) >=
      0 &&
    game.cityGrowth.getByCity(city).size() + (choice.populationChange ?? 0) >
      0 &&
    cultureOf(city, game) + (choice.culture ?? 0) >= 0 &&
    ((choice.buildingChange ?? 0) >= 0 ||
      buildingsIn(city, game).some(
        ({ kind }) => kind.key === choice.buildingClass
      )) &&
    religionsIn(city, game).length <= (choice.maxNumReligions ?? Infinity)
  );
};

export const improvementCalled = (key: string | undefined) =>
  improvementTable.find(({ entry }) => entry.key === key) ?? null;

export const featureCalled = (key: string | undefined) =>
  featureTable.find(({ entry }) => entry.key === key) ?? null;

const fitsTile = (
  choice: EventEntry,
  happening: Happening,
  game: Game
): boolean => {
  const tile = happening.tile();

  if (!isSomewhere(eventCalled(happening.event())) || tile === null) {
    return true;
  }

  const there = game.tileImprovements.getByTile(tile),
    improved = there.some((each) => knownImprovement(each) !== null),
    growing = growingOn(game, tile),
    {
      featureChange = 0,
      featureType,
      improvementChange = 0,
      improvementType,
      routeChange = 0,
    } = choice,
    feature = featureCalled(featureType),
    improvement = improvementCalled(improvementType);

  return (
    (featureChange <= 0 ||
      (!improved &&
        growing === null &&
        game.cities.getByTile(tile) === null &&
        feature !== null &&
        suits(feature.feature, tile.terrain()))) &&
    (featureChange >= 0 || growing !== null) &&
    // Nothing that's there already is built over, as they may not have been asked.
    (improvementChange <= 0 ||
      (!improved &&
        improvement !== null &&
        canHave(game, tile, improvement, happening.player()))) &&
    (improvementChange >= 0 || improved) &&
    (routeChange >= 0 ||
      (game.cities.getByTile(tile) === null &&
        there.some((each) => knownRoute(each) !== null)))
  );
};

const fitsUnit = (
  choice: EventEntry,
  happening: Happening,
  game: Game
): boolean => {
  const unit = happening.unit();

  return (
    (choice.unitExperience === undefined &&
      choice.unitImmobileTurns === undefined &&
      !choice.disbandUnit) ||
    (unit !== null &&
      !unit.destroyed() &&
      unit.player() === happening.player() &&
      (choice.unitExperience === undefined ||
        canGainExperience(unit, experienceDependencies(game))))
  );
};

const fitsOthers = (
  choice: EventEntry,
  happening: Happening,
  game: Game
): boolean => {
  const player = happening.player(),
    other = happening.other(),
    {
      attitudeModifier = 0,
      espionagePoints = 0,
      ourAttitudeModifier = 0,
    } = choice;

  return (
    (espionagePoints === 0 ||
      (other !== null &&
        pointsAgainst(player, other, game) + espionagePoints >= 0)) &&
    // What a person thinks of somebody is their own affair.
    (attitudeModifier === 0 ||
      (other !== null &&
        (ourAttitudeModifier !== 0 || !isHuman(other, game.clients)))) &&
    (choice.theirEnemyAttitudeModifier === undefined ||
      (other !== null &&
        ![null, player].includes(worstEnemyOf(other, game)))) &&
    (choice.convertOwnCities === undefined ||
      unconverted(player, choice, happening, game).length > 0) &&
    (choice.convertOtherCities === undefined ||
      unconverted(other, choice, happening, game).length > 0)
  );
};

/** Whether all that the choice the tables call `key` would do can be done, and paid for. */
export const mayChoose = (
  key: string,
  happening: Happening,
  game: Game
): boolean => {
  const choice = choiceCalled(key),
    player = happening.player(),
    revealed = resourceTable.find(
      ({ entry }) => entry.key === choice.bonusRevealed
    );

  return (
    // There's nothing to be done with somebody who's gone.
    (happening.other() === null ||
      civilizations(game.players.entries(), game.rules).includes(
        happening.other()!
      )) &&
    canPay(choice, happening, game) &&
    ((choice.techPercent === undefined &&
      choice.techCostPercent === undefined) ||
      advanceFor(choice, happening, game) !== null) &&
    (choice.prereqTech === undefined ||
      game.playerResearch
        .getByPlayer(player)
        .completed(advanceOf(choice.prereqTech))) &&
    (choice.unitClass === undefined ||
      unitFor(player, choice.unitClass) !== null) &&
    (revealed === undefined || !isRevealed(revealed, player, game)) &&
    fitsCity(choice, happening, game) &&
    fitsTile(choice, happening, game) &&
    fitsUnit(choice, happening, game) &&
    fitsOthers(choice, happening, game)
  );
};

/** What `happening`'s player may do about it. */
export const choicesFor = (happening: Happening, game: Game): string[] =>
  eventCalled(happening.event()).events.filter((key) =>
    mayChoose(key, happening, game)
  );
