import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** How many turns of Anarchy it takes `player` to change their state's religion. */
export declare const anarchyToConvert: (player: Player, game: Game) => number;
/** What `player`'s state could take up now: any religion that's in a city of theirs, or none again. */
export declare const religionsToAdopt: (
  player: Player,
  game: Game
) => (FoundedReligion | null)[];
/** `player`'s state takes up `religion`, or none. Says whether it did. */
export declare const adoptReligion: (
  player: Player,
  religion: FoundedReligion | null,
  game: Game
) => boolean;
