import { CivicEntry } from '../../tables/civics';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** How many turns of Anarchy a change that takes `base` and more for every so many cities comes to, for `player`. */
export declare const anarchyForCities: (
  player: Player,
  base: number,
  game: Game
) => number;
/** For how many turns `player` holds to a change, where it's `turns` for most. */
export declare const turnsHeldTo: (
  player: Player,
  turns: number,
  game: Game
) => number;
/** As many more `turns` of Anarchy among `player`'s people. */
export declare const beginAnarchy: (
  player: Player,
  turns: number,
  game: Pick<Game, 'extension'>
) => void;
/** Whatever Anarchy there is among `player`'s people is over. */
export declare const endAnarchy: (player: Player, game: Game) => void;
/** How many turns of Anarchy there'd be if `player` took up each of `keys`. */
export declare const anarchyToAdopt: (
  player: Player,
  keys: string[],
  game: Game
) => number;
/** What `player` could take up now that they don't have: nothing during Anarchy, nor for a while after they last did. */
export declare const civicsToAdopt: (
  player: Player,
  game: Game
) => CivicEntry[];
/** What `player`'s people do and their tiles make goes by their civics, so it's all worked out again. */
export declare const resettle: (player: Player, game: Game) => void;
/** Somebody else has `player` take up the civic called `key`, and hold to it: no Anarchy comes of it, as it wasn't their idea. */
export declare const forceCivic: (
  player: Player,
  key: string,
  game: Game
) => void;
/**
 * `player` takes up each of `keys`, in the place of what they have of its kind: one revolution, however many they change.
 *  They have them at once, though there's nothing to be had of them while there's Anarchy. Says whether anything changed.
 */
export declare const adoptCivics: (
  player: Player,
  keys: string[],
  game: Game
) => boolean;
