import { areOneSide, masterOf, sideOf } from '../../vassals/lib/vassals';
import { War } from '@civ-clone/library-diplomacy/Declarations';
import {
  PEACE_PROMISED,
  TURNS,
  WAR_SUCCESS,
  attitudeLevel,
  attitudeLevels,
} from './attitude';
import WarPlan, { WarAim } from '../WarPlan';
import {
  declareWar,
  makePeace,
} from '@civ-clone/base-diplomacy/lib/declareWar';
import { remembered, setRemembered } from '@civ-clone/base-attitude';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { apart } from '../../world/lib/apart';
import { areEnemies } from './enemies';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { dependenciesOf } from './dependencies';
import { defines } from '../../tables/defines';
import { hasMet } from './hasMet';
import { powerOf } from '../../power/lib/power';
import { temperOf } from './leaders';

/** How far off a city still counts towards whether a war for it is worth having. */
const IN_REACH = 20;

/** Everybody else still in the game `player` is at war with, whether or not they've a city left. */
export const atWarWith = (player: Player, game: Game): Player[] =>
  civilizations(game.players.entries(), game.rules).filter(
    (other) =>
      other !== player &&
      hasMet(player, other, game) &&
      areEnemies(player, other, game)
  );

/** And those of them with a city to fight for. */
export const enemiesOf = (player: Player, game: Game): Player[] =>
  atWarWith(player, game).filter(
    (other) => game.cities.getByPlayer(other).length > 0
  );

/** The wars `player` means to have, and those it's having of its own choice. */
export const plansOf = (
  player: Player,
  { interactions }: Pick<Game, 'interactions'>
): WarPlan[] =>
  interactions
    .getByPlayer(player)
    .filter(
      (interaction): interaction is WarPlan =>
        interaction instanceof WarPlan && interaction.planner() === player
    );

/** What `player` has in mind for `other`, if it chose to fight them. */
export const planFor = (
  player: Player,
  other: Player,
  game: Pick<Game, 'interactions'>
): WarPlan | null =>
  plansOf(player, game).find((plan) => plan.against() === other) ?? null;

/** Whether the two ended a war so lately that neither may go back on it, or one gave the other what it asked for. */
export const isPeaceSworn = (
  player: Player,
  other: Player,
  game: Pick<Game, 'extension' | 'interactions' | 'turn'>
): boolean =>
  (game.interactions
    .getByPlayers(player, other)
    .some((interaction) => interaction instanceof War) &&
    remembered(game, player, other, TURNS.peace) <
      defines.PEACE_TREATY_LENGTH) ||
  [
    [player, other],
    [other, player],
  ].some(
    ([holder, toward]) =>
      remembered(game, holder, toward, PEACE_PROMISED) > game.turn.value()
  );

/** Neither of the two goes to war with the other for as long as a peace is kept. */
export const promisePeace = (
  player: Player,
  other: Player,
  game: Pick<Game, 'interactions' | 'rules' | 'turn'>
): void =>
  setRemembered(
    game,
    player,
    other,
    PEACE_PROMISED,
    game.turn.value() + defines.PEACE_TREATY_LENGTH
  );

/**
 * Whether it's for `player` to end a peace with `other`. It isn't for who serves somebody, nor with those on one side with
 *  them, nor where anybody on either side has sworn peace with one on the other.
 */
export const mayBreakPeace = (
  player: Player,
  other: Player,
  game: Pick<Game, 'extension' | 'interactions' | 'turn'>
): boolean =>
  masterOf(player, game) === null &&
  !areOneSide(player, other, game) &&
  sideOf(player, game).every((one) =>
    sideOf(other, game).every((each) => !isPeaceSworn(one, each, game))
  );

/** Whether `player` may declare war on `other`. */
export const mayDeclareWar = (
  player: Player,
  other: Player,
  game: Pick<Game, 'extension' | 'interactions' | 'turn'>
): boolean =>
  player !== other &&
  hasMet(player, other, game) &&
  !areEnemies(player, other, game) &&
  mayBreakPeace(player, other, game);

/** `player` declares war on `other`, if it may. */
export const goToWar = (player: Player, other: Player, game: Game): boolean => {
  if (!mayDeclareWar(player, other, game)) {
    return false;
  }

  declareWar(dependenciesOf(game), player, other);

  return true;
};

/**
 * `player` has done to `other` what only an enemy would: where the two were at peace, that's as good as declaring war, and
 *  everybody takes it so.
 */
export const breakPeace = (player: Player, other: Player, game: Game): void => {
  // But between those on one side it's only a wrong.
  if (!areEnemies(player, other, game) && !areOneSide(player, other, game)) {
    declareWar(dependenciesOf(game), player, other);
  }
};

/** `player` and `other` stop fighting, and so does everybody on the side of either. */
export const endWar = (player: Player, other: Player, game: Game): void =>
  sideOf(player, game).forEach((one) =>
    sideOf(other, game)
      .filter((each) => each !== one)
      .forEach((each) => makePeace(dependenciesOf(game), one, each))
  );

/** `player` starts to get ready for a war with `other`. */
export const plan = (
  player: Player,
  other: Player,
  aim: WarAim,
  game: Game
): void =>
  game.interactions.register(
    new WarPlan(player, other, aim, game.rules, game.turn)
  );

/** How strong `other` and all on its side are thought to be next to `player` and those on theirs, and whoever's with it: 1 for as strong. */
export const oddsAgainst = (
  player: Player,
  other: Player,
  game: Game,
  allies: Player[] = []
): number => {
  const together = (players: Player[]): number =>
    [...new Set(players.flatMap((each) => sideOf(each, game)))].reduce(
      (total, each) => total + powerOf(each, game),
      0
    );

  return together([other]) / Math.max(1, together([player, ...allies]));
};

/**
 * What there is for `player` to gain from a war with `other`: the cities of theirs close to its own, the bigger and nearer
 *  the better, and twice as much for each step colder it feels about them. Ours, not how the original weighs it.
 */
export const warWorth = (player: Player, other: Player, game: Game): number => {
  const ours = game.cities.getByPlayer(player).map((city) => city.tile()),
    spoils = game.cities.getByPlayer(other).reduce((total, city) => {
      const near = Math.min(
        ...ours.map((tile) => apart(tile, city.tile()).across)
      );

      return (
        total +
        Math.max(0, 1 - near / IN_REACH) *
          (3 + game.cityGrowth.getByCity(city).size())
      );
    }, 0);

  return (
    spoils *
    2 **
      (attitudeLevels.length -
        1 -
        attitudeLevels.indexOf(attitudeLevel(player, other, game)))
  );
};

/** What each city a side has counts for in what peace is worth to it, and each point of what's been won from it. */
const CITY_AT_STAKE = 25,
  BEATEN = 10;

/**
 * What peace with `other` is worth to `player`, in gold: more the more cities there are to lose, the worse the war has gone,
 *  and the stronger the other side is. Ours, not how the original weighs it.
 */
export const peaceWorth = (
  player: Player,
  other: Player,
  game: Game
): number => {
  const ours = powerOf(player, game),
    theirs = powerOf(other, game);

  return Math.floor(
    (CITY_AT_STAKE * game.cities.getByPlayer(player).length +
      BEATEN * remembered(game, other, player, WAR_SUCCESS)) *
      // Twice as much as against somebody as strong, at the very worst.
      ((2 * theirs) / Math.max(1, ours + theirs))
  );
};

/**
 * What `player` would have from `other` for peace, in gold: nothing where it's about as dear to both, and below 0 where it's
 *  `player` that would pay.
 */
export const peacePrice = (
  player: Player,
  other: Player,
  game: Game
): number => {
  const [ours, theirs] = [
    peaceWorth(player, other, game),
    peaceWorth(other, player, game),
  ];

  return Math.max(ours, theirs) > 2 * Math.min(ours, theirs)
    ? theirs - ours
    : 0;
};

/** Whether `player`'s leader will hear of peace from `other` yet: sooner if the war goes badly, later if it was its own. */
export const willTalk = (
  player: Player,
  other: Player,
  game: Game
): boolean => {
  if (!areEnemies(player, other, game)) {
    return true;
  }

  const ours = 1 + remembered(game, player, other, WAR_SUCCESS),
    theirs = 1 + remembered(game, other, player, WAR_SUCCESS),
    wait =
      (temperOf(player).refuseToTalkWarThreshold ?? 0) *
      (planFor(player, other, game) !== null ? 2 : 1) *
      (theirs > 2 * ours ? 0.2 + (0.8 * 2 * ours) / theirs : 1);

  return remembered(game, player, other, TURNS.war) >= Math.floor(wait);
};
