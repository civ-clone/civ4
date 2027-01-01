import { CivilizationEntry } from '../tables/civilizations';
import Player from '@civ-clone/core-player/Player';
/** What the table has of `player`'s civilization, or nothing for one of another game's. */
export declare const civilizationOf: (
  player: Player
) => CivilizationEntry | null;
export default civilizationOf;
