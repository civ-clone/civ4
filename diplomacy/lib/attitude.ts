import { servesGladly, vassalsOf } from '../../vassals/lib/vassals';
import { powerOf } from '../../power/lib/power';
import {
  AttitudeEntry,
  memoriesOf,
  remembered,
} from '@civ-clone/base-attitude';
import { isHolyCity, stateReligionOf } from '../../religion/lib/religions';
import { landLostTo, shareLand } from './land';
import { Game } from '@civ-clone/core-game';
import { LeaderEntry } from '../../tables/leaders';
import Player from '@civ-clone/core-player/Player';
import { areEnemies } from './enemies';
import { hasMet, turnsSinceMet } from './hasMet';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { hasCivic } from '../../civics/lib/civics';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { levelOf } from '../../difficulty/level';
import { runningScore } from '../../score/lib/score';
import { temperOf } from './leaders';

// How a computer player's leader feels about another civilization: above 0 for them, below 0 against. What counts, and for
//  how much, is the game's own table's.

export type AttitudeLevel =
  | 'Furious'
  | 'Annoyed'
  | 'Cautious'
  | 'Pleased'
  | 'Friendly';

/** The levels, the coldest first. */
export const attitudeLevels: readonly AttitudeLevel[] = [
  'Furious',
  'Annoyed',
  'Cautious',
  'Pleased',
  'Friendly',
];

/** What's counted of the turns two have been something to each other, as against what one did. */
export const TURNS = {
  war: 'turns-at-war',
  peace: 'turns-at-peace',
  sameReligion: 'turns-of-one-religion',
  otherReligion: 'turns-of-another-religion',
  favouriteCivic: 'turns-of-our-favourite-civic',
  openBorders: 'turns-of-open-borders',
  sharedWar: 'turns-at-war-together',
} as const;

/** How much the better of it `holder` has had in battles with somebody, in the war they're at or were last. */
export const WAR_SUCCESS = 'war-success';

/** What `holder` has had of somebody, all told, by what it was worth to them, and what somebody gave whoever `holder` liked least. */
export const TRADE = {
  given: 'worth-given',
  traded: 'worth-traded',
  givenToEnemy: 'worth-given-to-our-enemy',
  tradedToEnemy: 'worth-traded-to-our-enemy',
  /** And the gold `holder` has given them, which there's only so much more of to come. */
  goldGiven: 'gold-given',
} as const;

// The most that trade counts for, and how much gold it has to have been worth for each of it, for each turn they've known
//  each other: twice that to an enemy, and a third of what the enemy paid for. The original asks for twice as much, of
//  something it reckons at 2 for each piece of gold.
// The most that somebody's having vassals counts against them.
const MOST_FOR_VASSALS = 6;

const MOST_FOR_TRADE = 4,
  WORTH_EACH = 2.5;

/** One thing that counts towards how a player feels. */
export interface AttitudeReason {
  cause: string;
  value: number;
}

// What each turn of something counts for, by the table: `divisor` of them for each point, as far as `limit`.
const over = (turns: number, divisor = 0, limit = 0): number =>
  divisor === 0
    ? 0
    : Math.max(
        -Math.abs(limit),
        Math.min(Math.abs(limit), Math.trunc(turns / divisor))
      );

/** How warlike a leader is at heart: the higher, the less so. The original adds a little luck as a game begins. */
const peaceable = ({ basePeaceWeight, peaceWeightRand }: LeaderEntry): number =>
  (basePeaceWeight ?? 0) + Math.floor((peaceWeightRand ?? 0) / 2);

const ranks = new WeakMap<object, { of: Player[]; turn: number }>();

// Everybody by their score, the highest first, as it was when this turn was first asked about.
const ranked = (game: Game): Player[] => {
  const turn = game.turn.value(),
    known = ranks.get(game.players);

  if (known?.turn === turn) {
    return known.of;
  }

  const scores = civilizations(game.players.entries(), game.rules).map(
      (player): [Player, number] => [player, runningScore(player, game)]
    ),
    of = scores
      .sort(([, one], [, other]) => other - one)
      .map(([player]) => player);

  ranks.set(game.players, { of, turn });

  return of;
};

const rankReasons = (
  holder: Player,
  toward: Player,
  temper: LeaderEntry,
  game: Game
): AttitudeReason[] => {
  const order = ranked(game),
    [ours, theirs] = [holder, toward].map((player) => order.indexOf(player));

  if (ours < 0 || theirs < 0) {
    return [];
  }

  const ahead = ours - theirs;

  return [
    {
      cause: 'rank',
      value: Math.trunc(
        ((ahead > 0
          ? temper.worseRankDifferenceAttitudeChange ?? 0
          : temper.betterRankDifferenceAttitudeChange ?? 0) *
          Math.abs(ahead)) /
          (order.length + 1)
      ),
    },
    {
      cause: 'both-behind',
      value: Math.min(ours, theirs) >= Math.floor(order.length / 2) ? 1 : 0,
    },
  ];
};

const religionReasons = (
  holder: Player,
  toward: Player,
  temper: LeaderEntry,
  game: Game
): AttitudeReason[] => {
  const [ours, theirs] = [holder, toward].map((player) =>
    stateReligionOf(player, game)
  );

  if (ours === null || theirs === null) {
    return [];
  }

  const atItsHeart = game.cities
    .getByPlayer(holder)
    .some((city) => isHolyCity(city, ours, game))
    ? 1
    : 0;

  return [
    ours === theirs
      ? {
          cause: 'same-religion',
          value:
            (temper.sameReligionAttitudeChange ?? 0) +
            atItsHeart +
            over(
              remembered(game, holder, toward, TURNS.sameReligion),
              temper.sameReligionAttitudeDivisor,
              temper.sameReligionAttitudeChangeLimit
            ),
        }
      : {
          cause: 'other-religion',
          value:
            (temper.differentReligionAttitudeChange ?? 0) -
            atItsHeart +
            over(
              remembered(game, holder, toward, TURNS.otherReligion),
              temper.differentReligionAttitudeDivisor,
              temper.differentReligionAttitudeChangeLimit
            ),
        },
  ];
};

/** Whether both have the civic `holder`'s leader likes best. */
export const shareFavouriteCivic = (
  holder: Player,
  toward: Player,
  game: Game
): boolean => {
  const favourite = temperOf(holder).favoriteCivic;

  return (
    favourite !== undefined &&
    [holder, toward].every((player) =>
      hasCivic(player, ({ key }) => key === favourite, game)
    )
  );
};

/** Whether the two are at war with the same somebody, and not with each other. */
export const shareWar = (player: Player, other: Player, game: Game): boolean =>
  !areEnemies(player, other, game) &&
  civilizations(game.players.entries(), game.rules).some(
    (third) =>
      third !== player &&
      third !== other &&
      // Nobody's at peace with whoever they've yet to meet, but that's no war.
      [player, other].every(
        (each) => hasMet(each, third, game) && areEnemies(each, third, game)
      )
  );

// Somebody who gives more than they get is thought well of, and somebody who deals with whoever it likes least is not.
const tradeReasons = (
  holder: Player,
  toward: Player,
  game: Game
): AttitudeReason[] => {
  const worth = (cause: string, of = holder, by = toward): number =>
      remembered(game, of, by, cause),
    each = (turnsSinceMet(holder, toward, game) + 1) * WORTH_EACH,
    counted = (value: number): number =>
      Math.max(0, Math.min(MOST_FOR_TRADE, Math.trunc(value)));

  return [
    {
      cause: 'fair-trade',
      value: counted(
        (worth(TRADE.given) +
          Math.max(
            0,
            worth(TRADE.traded) - worth(TRADE.traded, toward, holder)
          )) /
          each
      ),
    },
    {
      cause: 'trade-with-our-enemy',
      value:
        0 -
        counted(
          (worth(TRADE.givenToEnemy) +
            Math.trunc(worth(TRADE.tradedToEnemy) / 3)) /
            (each * 2)
        ),
    },
  ];
};

/** How much the strength of those who serve `toward` is held against them, by how much of everybody's it is. */
const resentment = (holder: Player, toward: Player, game: Game): number => {
  const vassals = vassalsOf(toward, game);

  if (vassals.length === 0 || vassals.includes(holder)) {
    return 0;
  }

  const strength = (players: Player[]): number =>
    players.reduce((total, player) => total + powerOf(player, game), 0);

  return Math.floor(
    (MOST_FOR_VASSALS * strength(vassals)) /
      Math.max(1, strength(civilizations(game.players.entries(), game.rules)))
  );
};

/** Everything `holder`'s leader has for and against `toward`, and what each counts for, but for what counts for nothing. */
export const attitudeReasons = (
  holder: Player,
  toward: Player,
  game: Game
): AttitudeReason[] => {
  const temper = temperOf(holder),
    atWar = areEnemies(holder, toward, game),
    turns = (cause: string): number => remembered(game, holder, toward, cause),
    lost = landLostTo(holder, toward, game),
    percents = temper.memoryAttitudePercents ?? {},
    between: AttitudeReason[] = [];

  if (!isHuman(toward, game.clients)) {
    const theirs = temperOf(toward);

    between.push(
      {
        cause: 'alike',
        value: 4 - Math.abs(peaceable(temper) - peaceable(theirs)),
      },
      {
        cause: 'warmongers',
        value: Math.min(
          temper.warmongerRespect ?? 0,
          theirs.warmongerRespect ?? 0
        ),
      }
    );
  }

  return [
    {
      cause: 'leader',
      value:
        (temper.baseAttitude ?? 0) +
        (levelOf(toward, game.difficulty, game.clients).attitudeChange ?? 0),
    },
    ...between,
    ...rankReasons(holder, toward, temper, game),
    {
      cause: 'lost-war',
      value:
        remembered(game, toward, holder, WAR_SUCCESS) > turns(WAR_SUCCESS)
          ? temper.lostWarAttitudeChange ?? 0
          : 0,
    },
    {
      cause: 'close-borders',
      value: Math.trunc(
        ((temper.closeBordersAttitudeChange ?? 0) *
          (Math.min(60, 3 * lost) +
            (shareLand(holder, toward, game) ? 40 : 0))) /
          100
      ),
    },
    {
      cause: 'war',
      value:
        (atWar ? -3 : 0) +
        over(
          turns(TURNS.war),
          temper.atWarAttitudeDivisor,
          temper.atWarAttitudeChangeLimit
        ),
    },
    {
      cause: 'peace',
      value: over(
        turns(TURNS.peace),
        temper.atPeaceAttitudeDivisor,
        temper.atPeaceAttitudeChangeLimit
      ),
    },
    ...religionReasons(holder, toward, temper, game),
    {
      cause: 'open-borders',
      value: atWar
        ? 0
        : over(
            turns(TURNS.openBorders),
            temper.openBordersAttitudeDivisor,
            temper.openBordersAttitudeChangeLimit
          ),
    },
    {
      cause: 'war-together',
      value: atWar
        ? 0
        : (shareWar(holder, toward, game)
            ? temper.shareWarAttitudeChange ?? 0
            : 0) +
          over(
            turns(TURNS.sharedWar),
            temper.shareWarAttitudeDivisor,
            temper.shareWarAttitudeChangeLimit
          ),
    },
    {
      cause: 'favourite-civic',
      value: shareFavouriteCivic(holder, toward, game)
        ? (temper.favoriteCivicAttitudeChange ?? 0) +
          over(
            turns(TURNS.favouriteCivic),
            temper.favoriteCivicAttitudeDivisor,
            temper.favoriteCivicAttitudeChangeLimit
          )
        : 0,
    },
    ...tradeReasons(holder, toward, game),
    { cause: 'vassals', value: -resentment(holder, toward, game) },
    ...memoriesOf(game, holder, toward)
      .filter((entry: AttitudeEntry) => percents[entry.cause()] !== undefined)
      .map((entry) => ({
        cause: entry.cause(),
        value: Math.trunc((entry.value() * percents[entry.cause()]) / 100),
      })),
  ].filter(({ value }) => value !== 0);
};

/** What somebody promised `holder`'s peace by giving it what it asked for is remembered by: the turn it's until. */
export const PEACE_PROMISED = 'peace-promised-until';

/** How `holder` feels about `toward`, all told. Whoever serves somebody of their own accord thinks nobody better. */
export const attitudeOf = (
  holder: Player,
  toward: Player,
  game: Game
): number =>
  servesGladly(holder, toward, game)
    ? 100
    : Math.max(
        -100,
        Math.min(
          100,
          attitudeReasons(holder, toward, game).reduce(
            (total, { value }) => total + value,
            0
          )
        )
      );

/** What a feeling is called. */
export const levelFor = (attitude: number): AttitudeLevel =>
  attitude >= 10
    ? 'Friendly'
    : attitude >= 3
    ? 'Pleased'
    : attitude <= -10
    ? 'Furious'
    : attitude <= -3
    ? 'Annoyed'
    : 'Cautious';

/** What `holder`'s feeling about `toward` is called. */
export const attitudeLevel = (
  holder: Player,
  toward: Player,
  game: Game
): AttitudeLevel => levelFor(attitudeOf(holder, toward, game));

/** Whoever `holder`'s leader likes least of all it has met, if it has anything against any of them. */
export const worstEnemyOf = (holder: Player, game: Game): Player | null =>
  civilizations(game.players.entries(), game.rules)
    .filter((other) => other !== holder && hasMet(holder, other, game))
    .map((other): [Player, number] => [other, attitudeOf(holder, other, game)])
    .filter(([, attitude]) =>
      ['Annoyed', 'Furious'].includes(levelFor(attitude))
    )
    .sort(([, one], [, other]) => one - other)[0]?.[0] ?? null;

/** Whether `holder` feels at least `level` about `toward`. */
export const feelsAtLeast = (
  holder: Player,
  toward: Player,
  level: AttitudeLevel,
  game: Game
): boolean =>
  attitudeLevels.indexOf(attitudeLevel(holder, toward, game)) >=
  attitudeLevels.indexOf(level);

export default attitudeLevel;
