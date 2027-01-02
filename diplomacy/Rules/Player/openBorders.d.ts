import {
  AgreementEnded,
  AgreementLength,
} from '@civ-clone/core-agreement/Rules';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** Whether `player`'s leader would have its borders open to `other`. */
export declare const wouldOpenBorders: (
  player: Player,
  other: Player,
  game: Game
) => boolean;
/** Computer players open their borders to each other, and close them again to those they've come to like less. */
export declare const getRules: (
  game: Game
) => (AgreementEnded | AgreementLength | TurnStart)[];
export default getRules;
