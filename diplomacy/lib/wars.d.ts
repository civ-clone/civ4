import WarPlan, { WarAim } from '../WarPlan';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Everybody else still in the game `player` is at war with. */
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
/** Whether the two signed a peace to end a war so lately that neither may go back on it. */
export declare const isPeaceSworn: (
  player: Player,
  other: Player,
  { interactions, turn }: Pick<Game, 'interactions' | 'turn'>
) => boolean;
/** Whether `player` may declare war on `other`. */
export declare const mayDeclareWar: (
  player: Player,
  other: Player,
  game: Pick<Game, 'interactions' | 'turn'>
) => boolean;
/** `player` declares war on `other`, if it may. */
export declare const goToWar: (
  player: Player,
  other: Player,
  game: Game
) => boolean;
/** `player` and `other` stop fighting. */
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
/** How strong `other` is thought to be next to `player`, and whoever's with it: 1 for as strong. */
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
 * What peace with `other` is worth to `player`, in gold: more the more there is to lose, the worse the war has gone, and the
 *  stronger the other side is, and less to somebody well on the way to all they have.
 */
export declare const peaceWorth: (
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
