import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
export type AttitudeLevel =
  | 'Furious'
  | 'Annoyed'
  | 'Cautious'
  | 'Pleased'
  | 'Friendly';
/** The levels, the coldest first. */
export declare const attitudeLevels: readonly AttitudeLevel[];
/** What's counted of the turns two have been something to each other, as against what one did. */
export declare const TURNS: {
  readonly war: 'turns-at-war';
  readonly peace: 'turns-at-peace';
  readonly sameReligion: 'turns-of-one-religion';
  readonly otherReligion: 'turns-of-another-religion';
  readonly favouriteCivic: 'turns-of-our-favourite-civic';
  readonly openBorders: 'turns-of-open-borders';
  readonly sharedWar: 'turns-at-war-together';
};
/** How much the better of it `holder` has had in battles with somebody, in the war they're at or were last. */
export declare const WAR_SUCCESS = 'war-success';
/** What `holder` has had of somebody, all told, by what it was worth to them, and what somebody gave whoever `holder` liked least. */
export declare const TRADE: {
  readonly given: 'worth-given';
  readonly traded: 'worth-traded';
  readonly givenToEnemy: 'worth-given-to-our-enemy';
  readonly tradedToEnemy: 'worth-traded-to-our-enemy';
  /** And the gold `holder` has given them, which there's only so much more of to come. */
  readonly goldGiven: 'gold-given';
};
/** One thing that counts towards how a player feels. */
export interface AttitudeReason {
  cause: string;
  value: number;
}
/** Whether both have the civic `holder`'s leader likes best. */
export declare const shareFavouriteCivic: (
  holder: Player,
  toward: Player,
  game: Game
) => boolean;
/** Whether the two are at war with the same somebody, and not with each other. */
export declare const shareWar: (
  player: Player,
  other: Player,
  game: Game
) => boolean;
/** Everything `holder`'s leader has for and against `toward`, and what each counts for, but for what counts for nothing. */
export declare const attitudeReasons: (
  holder: Player,
  toward: Player,
  game: Game
) => AttitudeReason[];
/** What somebody promised `holder`'s peace by giving it what it asked for is remembered by: the turn it's until. */
export declare const PEACE_PROMISED = 'peace-promised-until';
/** How `holder` feels about `toward`, all told. Whoever serves somebody of their own accord thinks nobody better. */
export declare const attitudeOf: (
  holder: Player,
  toward: Player,
  game: Game
) => number;
/** What a feeling is called. */
export declare const levelFor: (attitude: number) => AttitudeLevel;
/** What `holder`'s feeling about `toward` is called. */
export declare const attitudeLevel: (
  holder: Player,
  toward: Player,
  game: Game
) => AttitudeLevel;
/** Whoever `holder`'s leader likes least of all it has met, if it has anything against any of them. */
export declare const worstEnemyOf: (
  holder: Player,
  game: Game
) => Player | null;
/** Whether `holder` feels at least `level` about `toward`. */
export declare const feelsAtLeast: (
  holder: Player,
  toward: Player,
  level: AttitudeLevel,
  game: Game
) => boolean;
export default attitudeLevel;
