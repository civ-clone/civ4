import { Peace, War } from '@civ-clone/library-diplomacy/Declarations';
import { TURNS, WAR_SUCCESS, attitudeLevel, attitudeLevels } from './attitude';
import WarPlan, { WarAim } from '../WarPlan';
import {
  declareWar,
  makePeace,
} from '@civ-clone/base-diplomacy/lib/declareWar';
import { remembered } from '@civ-clone/base-attitude';
import Dependencies from '@civ-clone/base-diplomacy/lib/Dependencies';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { apart } from '../../world/lib/apart';
import { areEnemies } from './enemies';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { defines } from '../../tables/defines';
import { hasMet } from './hasMet';
import { landOf, peopleOf } from '../../score/lib/score';
import { powerOf } from '../../power/lib/power';
import { temperOf } from './leaders';

/** How far off a city still counts towards whether a war for it is worth having. */
const IN_REACH = 20;

const dependenciesOf = ({ interactions, rules, turn }: Game): Dependencies =>
  ({
    interactionRegistry: interactions,
    ruleRegistry: rules,
    turn,
  } as Dependencies);

/** Everybody else still in the game `player` is at war with. */
export const enemiesOf = (player: Player, game: Game): Player[] =>
  civilizations(game.players.entries(), game.rules).filter(
    (other) =>
      other !== player &&
      hasMet(player, other, game) &&
      game.cities.getByPlayer(other).length > 0 &&
      areEnemies(player, other, game)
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

/** Whether the two signed a peace to end a war so lately that neither may go back on it. */
export const isPeaceSworn = (
  player: Player,
  other: Player,
  { interactions, turn }: Pick<Game, 'interactions' | 'turn'>
): boolean => {
  const between = interactions.getByPlayers(player, other);

  return (
    between.some((interaction) => interaction instanceof War) &&
    between.some(
      (interaction) =>
        interaction instanceof Peace &&
        interaction.active() &&
        turn.value() - interaction.when() < defines.PEACE_TREATY_LENGTH
    )
  );
};

/** Whether `player` may declare war on `other`. */
export const mayDeclareWar = (
  player: Player,
  other: Player,
  game: Pick<Game, 'interactions' | 'turn'>
): boolean =>
  player !== other &&
  hasMet(player, other, game) &&
  !areEnemies(player, other, game) &&
  !isPeaceSworn(player, other, game);

/** `player` declares war on `other`, if it may. */
export const goToWar = (player: Player, other: Player, game: Game): boolean => {
  if (!mayDeclareWar(player, other, game)) {
    return false;
  }

  declareWar(dependenciesOf(game), player, other);

  return true;
};

/** `player` and `other` stop fighting. */
export const endWar = (player: Player, other: Player, game: Game): void =>
  makePeace(dependenciesOf(game), player, other);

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

/** How strong `other` is thought to be next to `player`, and whoever's with it: 1 for as strong. */
export const oddsAgainst = (
  player: Player,
  other: Player,
  game: Game,
  allies: Player[] = []
): number =>
  powerOf(other, game) /
  Math.max(
    1,
    [player, ...allies].reduce((total, each) => total + powerOf(each, game), 0)
  );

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

/**
 * What peace with `other` is worth to `player`, in gold: more the more there is to lose, the worse the war has gone, and the
 *  stronger the other side is, and less to somebody well on the way to all they have.
 */
export const peaceWorth = (
  player: Player,
  other: Player,
  game: Game
): number => {
  const both = [player, other],
    ours = Math.max(1, powerOf(player, game)),
    theirs = Math.max(1, powerOf(other, game)),
    stake =
      100 +
      3 *
        both.reduce(
          (total, each) => total + game.cities.getByPlayer(each).length,
          0
        ) +
      both.reduce((total, each) => total + peopleOf(each, game), 0) +
      20 * remembered(game, other, player, WAR_SUCCESS),
    land = both.map((each) => Math.max(1, landOf(each, game)));

  return Math.floor(
    ((stake * (theirs + 10)) / (ours + theirs + 10)) *
      (ours > 1.2 * theirs && land[0] > 1.2 * land[1]
        ? (0.9 * land[1]) / land[0]
        : 1) *
      (both.some(
        (each) =>
          planFor(each, each === player ? other : player, game)?.aim() ===
          'total'
      )
        ? 2
        : 1)
  );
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
