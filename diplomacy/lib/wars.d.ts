import WarPlan, { WarAim } from '../WarPlan';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Everybody else still in the game `player` is at war with, whether or not they've a city left. */
export declare const atWarWith: (player: Player, game: Game) => Player[];
/** And those of them with a city to fight for. */
export declare const enemiesOf: (player: Player, game: Game) => Player[];
/** The wars `player` means to have, and those it's having of its own choice. */
export declare const plansOf: (
  player: Player,
  { interactions }: Pick<Game, 'interactions'>
) => WarPlan[];
/** What `player` has in mind for `other`, if it chose to fight them. */
export declare const planFor: (
  player: Player,
  other: Player,
  game: Pick<Game, 'interactions'>
) => WarPlan | null;
/** Whether the two ended a war so lately that neither may go back on it, or one gave the other what it asked for. */
export declare const isPeaceSworn: (
  player: Player,
  other: Player,
  game: Pick<Game, 'extension' | 'interactions' | 'turn'>
) => boolean;
/** Neither of the two goes to war with the other for as long as a peace is kept. */
export declare const promisePeace: (
  player: Player,
  other: Player,
  game: Pick<Game, 'interactions' | 'rules' | 'turn'>
) => void;
/**
 * Whether it's for `player` to end a peace with `other`. It isn't for who serves somebody, nor with those on one side with
 *  them, nor where anybody on either side has sworn peace with one on the other.
 */
export declare const mayBreakPeace: (
  player: Player,
  other: Player,
  game: Pick<Game, 'extension' | 'interactions' | 'turn'>
) => boolean;
/** Whether `player` may declare war on `other`. */
export declare const mayDeclareWar: (
  player: Player,
  other: Player,
  game: Pick<Game, 'extension' | 'interactions' | 'turn'>
) => boolean;
/** `player` declares war on `other`, if it may. */
export declare const goToWar: (
  player: Player,
  other: Player,
  game: Game
) => boolean;
/**
 * `player` has done to `other` what only an enemy would: where the two were at peace, that's as good as declaring war, and
 *  everybody takes it so.
 */
export declare const breakPeace: (
  player: Player,
  other: Player,
  game: Game
) => void;
/** `player` and `other` stop fighting, and so does everybody on the side of either. */
export declare const endWar: (
  player: Player,
  other: Player,
  game: Game
) => void;
/** `player` starts to get ready for a war with `other`. */
export declare const plan: (
  player: Player,
  other: Player,
  aim: WarAim,
  game: Game
) => void;
/** How strong `other` and all on its side are thought to be next to `player` and those on theirs, and whoever's with it: 1 for as strong. */
export declare const oddsAgainst: (
  player: Player,
  other: Player,
  game: Game,
  allies?: Player[]
) => number;
/**
 * What there is for `player` to gain from a war with `other`: the cities of theirs close to its own, the bigger and nearer
 *  the better, and twice as much for each step colder it feels about them. Ours, not how the original weighs it.
 */
export declare const warWorth: (
  player: Player,
  other: Player,
  game: Game
) => number;
/**
 * What peace with `other` is worth to `player`, in gold: more the more cities there are to lose, the worse the war has gone,
 *  and the stronger the other side is. Ours, not how the original weighs it.
 */
export declare const peaceWorth: (
  player: Player,
  other: Player,
  game: Game
) => number;
/**
 * What `player` would have from `other` for peace, in gold: nothing where it's about as dear to both, and below 0 where it's
 *  `player` that would pay.
 */
export declare const peacePrice: (
  player: Player,
  other: Player,
  game: Game
) => number;
/** Whether `player`'s leader will hear of peace from `other` yet: sooner if the war goes badly, later if it was its own. */
export declare const willTalk: (
  player: Player,
  other: Player,
  game: Game
) => boolean;
