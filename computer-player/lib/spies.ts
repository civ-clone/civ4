import { MissionOffer, missionsFor } from '../../espionage/lib/missions';
import { hostOf, isSpy } from '../../espionage/lib/spies';
import { pointsAgainst, rivalsOf } from '../../espionage/lib/points';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { attitudeLevel } from '../../diplomacy/lib/attitude';
import { canReach } from '@civ-clone/base-strategy-great-person/Strategies/walking';
import { knows as hasFound } from './guards';
import { defines } from '../../tables/defines';
import { turnsStill } from '../../unit/lib/stillness';

/** Somebody isn't worth a spy before there's as much as this to spend on them. */
const WORTH_A_SPY = 200;

const MOST_SPIES = 2;

/** What it's worth giving a spy away for: what costs less than this does too little, as taking the last of somebody's gold. */
const LEAST_TO_SPEND = 20;

/** What each mission is worth for each point it costs: against an enemy, and against anybody else who isn't a friend. */
const WORTH: { [mission: string]: [atWar: number, atPeace: number] } = {
  BuyTech: [3, 3],
  CityInsertCulture: [0, 1],
  CityPoisonWater: [1, 0],
  CityRevolt: [0.5, 0],
  CityUnhappiness: [1, 0],
  Counterespionage: [0, 0],
  DestroyBuilding: [0.5, 0],
  DestroyImprovement: [1, 0],
  DestroyProduction: [1.5, 0],
  StealTreasury: [1, 1],
};

/** Whom `player` would send spies to: nobody they're friends with, and nobody they've little to spend on, whoever there's most on first. */
export const marksOf = (player: Player, game: Game): Player[] =>
  rivalsOf(player, game)
    .filter(
      (rival) =>
        pointsAgainst(player, rival, game) >= WORTH_A_SPY &&
        (areEnemies(player, rival, game) ||
          attitudeLevel(player, rival, game) !== 'Friendly')
    )
    .sort(
      (one, other) =>
        pointsAgainst(player, other, game) - pointsAgainst(player, one, game)
    );

/** The best `spy` could do to `on` where they are, if it's worth doing: the most for what it costs, and of two as good, the dearer. */
export const bestMission = (
  spy: Unit,
  on: Player,
  game: Game
): MissionOffer | null => {
  const atWar = areEnemies(spy.player(), on, game),
    worthOf = ({ mission }: MissionOffer): number =>
      WORTH[mission]?.[atWar ? 0 : 1] ?? 0;

  return (
    missionsFor(spy, on, game)
      .filter((offer) => worthOf(offer) > 0 && offer.cost >= LEAST_TO_SPEND)
      .sort(
        (one, other) => worthOf(other) - worthOf(one) || other.cost - one.cost
      )[0] ?? null
  );
};

/** Whether `spy` has lain low for as long as it's any use to, which makes all they do the cheaper. */
export const isReady = (spy: Unit, game: Game): boolean =>
  turnsStill(spy, game) >= defines.MAX_FORTIFY_TURNS;

/** The cities of `mark`'s that `spy`'s player has seen and they can get to, the nearest first. */
export const waysIn = (spy: Unit, mark: Player, game: Game): City[] =>
  game.cities
    .getByPlayer(mark)
    .filter(
      (city) =>
        hasFound(spy.player(), city.tile(), game) &&
        canReach(spy, city.tile(), game)
    )
    .sort(
      (one, other) =>
        one.tile().distanceFrom(spy.tile()) -
        other.tile().distanceFrom(spy.tile())
    );

/** How many spies `city`'s player has any use for from there: one for each of those they'd spy on with a city on the same land, as they go on foot, and no more than a couple. */
export const spiesWanted = (city: City, game: Game): number =>
  Math.min(
    MOST_SPIES,
    marksOf(city.player(), game).filter((mark) =>
      game.cities
        .getByPlayer(mark)
        .some(
          (each) =>
            game.landMasses.getByTile(each.tile()) ===
            game.landMasses.getByTile(city.tile())
        )
    ).length
  );

/** Whose land `spy` is at work on, if it's a city of somebody worth spying on. */
export const placeOfWork = (spy: Unit, game: Game): Player | null => {
  const on = isSpy(spy) ? hostOf(spy, game) : null;

  return on !== null &&
    game.cities.getByTile(spy.tile()) !== null &&
    marksOf(spy.player(), game).includes(on)
    ? on
    : null;
};
