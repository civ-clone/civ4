import {
  TURNS,
  WAR_SUCCESS,
  attitudeLevels,
  attitudeReasons,
  levelFor,
} from '../../diplomacy/lib/attitude';
import {
  atWarWith,
  isPeaceSworn,
  mayBreakPeace,
  planFor,
} from '../../diplomacy/lib/wars';
import { dominationNeeds, dominationOf } from '../../game-end/lib/victory';
import { landOf, peopleOf } from '../../score/lib/score';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { defines } from '../../tables/defines';
import { mayServe } from './become';
import { powerOf } from '../../power/lib/power';
import { remembered } from '@civ-clone/base-attitude';
import { shareLand } from '../../diplomacy/lib/land';
import { temperOf } from '../../diplomacy/lib/leaders';
import { vassalages } from '../Vassalage';
import { masterOf } from './vassals';
import { AttitudeLevel } from '../../diplomacy/lib/attitude';

/** How much stronger than they are somebody has to think themselves to fight on, in percent, where they'd else be a vassal. */
const FIGHTS_ON = 140;

/** For how long a war goes on before anybody thinks of giving in, and somebody serves before they think of leaving. */
const AFTER = 10;

/** How near the land or the people it takes to dominate the world somebody is before they'd sooner have it themselves. */
const CLOSE = 0.75;

const numberOf = (value: string | undefined): number =>
  attitudeLevels.indexOf((value ?? 'Cautious') as AttitudeLevel);

/** Whether a vassal of `master`'s may go free of them: they've lost too much while they served, or are half as great themselves. */
export const mayRevolt = (player: Player, game: Game): boolean => {
  const vassalage = game.extension(vassalages).getByVassal(player);

  return (
    vassalage !== null &&
    (100 * landOf(player, game) <
      defines.VASSAL_REVOLT_OWN_LOSSES_FACTOR * vassalage.landThen() ||
      isHalfAsGreat(player, vassalage.master(), game))
  );
};

const isHalfAsGreat = (player: Player, other: Player, game: Game): boolean =>
  100 * landOf(player, game) >=
    defines.FREE_VASSAL_LAND_PERCENT * landOf(other, game) &&
  100 * peopleOf(player, game) >=
    defines.FREE_VASSAL_POPULATION_PERCENT * peopleOf(other, game);

/** What `player`'s leader feels about `other`, whether or not they serve them. */
const feelingFor = (player: Player, other: Player, game: Game): number =>
  attitudeReasons(player, other, game).reduce(
    (total, { value }) => total + value,
    0
  );

/**
 * Whether `player`'s leader would sooner serve `master` than stand alone, or go on serving them: if it's weak beside everybody, and
 *  beside them, and not near to having the world for itself. Giving in, it goes by how the war has gone. Otherwise it has to
 *  think well enough of them, more so the less it has to fear from its neighbours.
 */
export const wouldServe = (
  player: Player,
  master: Player,
  game: Game
): boolean => {
  const atWar = areEnemies(player, master, game),
    won = (by: Player, from: Player): number =>
      remembered(game, by, from, WAR_SUCCESS);

  if (
    atWar &&
    won(player, master) + 4 * defines.WAR_SUCCESS_CITY_CAPTURING >
      won(master, player)
  ) {
    return false;
  }

  const everybody = civilizations(game.players.entries(), game.rules).filter(
      (each) => game.cities.getByPlayer(each).length > 0
    ),
    others = everybody.filter((each) => each !== player && each !== master),
    isOurWar = (other: Player): boolean =>
      atWarWith(player, game).includes(other),
    isTheirWar = (other: Player): boolean =>
      atWarWith(master, game).includes(other),
    serves = masterOf(player, game) === master;

  // Of those who serve them already there's none: their wars are the same.
  if (
    others.some((other) =>
      isTheirWar(other) && !isOurWar(other)
        ? atWar
          ? isPeaceSworn(player, other, game)
          : !mayBreakPeace(player, other, game)
        : false
    )
  ) {
    return false;
  }

  const ours = powerOf(player, game),
    theirs = powerOf(master, game);

  let average =
      everybody.reduce((total, each) => total + powerOf(each, game), 0) /
      Math.max(1, everybody.length),
    dread = theirs,
    warmth = 0;

  if (atWar) {
    const beatenBy = Math.max(10, won(master, player)),
      worstOfTheRest = Math.max(
        0,
        ...others.filter(isOurWar).map((other) => won(other, player))
      ),
      // Nobody gives in to one of several who hasn't done the most to beat them.
      held =
        Math.max(10, won(player, master)) +
        Math.max(0, worstOfTheRest - beatenBy);

    dread = (2 * theirs * beatenBy) / (beatenBy + held);
  } else if (!shareLand(player, master, game)) {
    dread = theirs / 2;
  }

  for (const other of others) {
    if (!shareLand(player, other, game)) {
      continue;
    }

    const power = powerOf(other, game);

    if (power > ours) {
      if (isTheirWar(other) && !isOurWar(other)) {
        return false;
      }

      average = (2 * average * power) / (power + ours);
      warmth += Math.floor((3 * power) / Math.max(1, ours)) - 2;
    }

    if (isOurWar(other) && !isTheirWar(other)) {
      average *= (ours + theirs) / Math.max(1, ours);
    }
  }

  const thinks =
    (ours *
      ((atWar ? FIGHTS_ON : 100) +
        (temperOf(player).vassalPowerModifier ?? 0))) /
    100;

  if (
    thinks > average ||
    3 * thinks > 2 * dread ||
    isHalfAsGreat(player, master, game)
  ) {
    return false;
  }

  const needs = dominationNeeds(game),
    [own, them] = [player, master].map((each) => dominationOf(each, game));

  if (own.land > CLOSE * needs.land || own.people > CLOSE * needs.people) {
    return false;
  }

  if (atWar) {
    return true;
  }

  const feeling = feelingFor(player, master, game);

  return (
    // Nor does anybody hand the world to somebody.
    (serves ||
      own.land + them.land <= CLOSE * needs.land ||
      own.people + them.people <= CLOSE * needs.people) &&
    (serves || shareLand(player, master, game)) &&
    planFor(player, master, game) === null &&
    levelFor(feeling) !== 'Furious' &&
    attitudeLevels.indexOf(levelFor(feeling + warmth)) >
      numberOf(temperOf(player).vassalRefuseAttitudeThreshold)
  );
};

/** Whether `player`'s leader has had enough of a war with `other` to give in to them. */
export const wouldSurrender = (
  player: Player,
  other: Player,
  game: Game
): boolean =>
  remembered(game, player, other, TURNS.war) > AFTER &&
  mayServe(player, other, game) &&
  wouldServe(player, other, game);

/** Whether a computer player takes somebody it's beating as its vassal, rather than finish them: not for a last city. Ours. */
export const wouldTakeIn = (player: Player, game: Game): boolean =>
  game.cities.getByPlayer(player).length > 1;

/** Whether `player` is done with serving whoever they serve. Who gave in has to be able to, and who didn't has to want to. */
export const wouldLeave = (player: Player, game: Game): boolean => {
  const vassalage = game.extension(vassalages).getByVassal(player);

  return (
    vassalage !== null &&
    game.turn.value() - vassalage.began() > AFTER &&
    (mayRevolt(player, game) ||
      (!vassalage.surrendered() &&
        !wouldServe(player, vassalage.master(), game)))
  );
};
