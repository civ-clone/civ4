import { KnownReligion } from '../religionTable';
import { FoundedReligion } from '@civ-clone/core-religion/FoundedReligion';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/**
 * `player` founds `known`, and with `award` has the Missionaries that come with the later ones. Nothing comes of it while
 *  they've no city to found it in, or if it has been founded already.
 */
export declare const foundReligion: (
  player: Player,
  known: KnownReligion,
  game: Game,
  award?: boolean
) => FoundedReligion | null;
/**
 * Once the game is under way, what nobody has founded though somebody has long known how is founded by whoever of them has
 *  the fewest religions about.
 */
export declare const foundForgotten: (game: Game) => void;
