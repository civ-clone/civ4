import Approach from '../Approach';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/**
 * `leader` comes to `person` with something, if it has anything to come with that its own numbers have it think of just now.
 *  Answers what it put to them, which waits on them as any offer does.
 */
export declare const approach: (
  leader: Player,
  person: Player,
  game: Game
) => Approach | null;
/** `leader` hears what became of whatever it came to people with, and takes it as it will. */
export declare const takeAnswers: (leader: Player, game: Game) => void;
