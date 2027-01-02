import Happening from '../Happening';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
declare global {
  interface ChoiceMetaDataMap {
    /** What to do about what has happened, by the key the tables have each choice under. */
    'event.choose': string;
  }
}
/** Something may happen to `player`, as their turn comes: seldom at first, and then more often. */
export declare const mayHappen: (player: Player, game: Game) => void;
/** What `happening` is, in plain words, for whoever's asked about it. */
export declare const toldOf: (happening: Happening, game: Game) => object;
/** Asks `player`, a person, what to do about each thing that has happened. Nothing here waits for an answer. */
export declare const askAbout: (player: Player, game: Game) => Promise<void>;
