import { Game } from '@civ-clone/core-game';
import GreatPersonBorn from '@civ-clone/core-great-person/Rules/GreatPersonBorn';
import GreatPersonHurried from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonHurried';
import GreatPersonJoined from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonJoined';
import GreatPersonTraded from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonTraded';
import GreatWorkCreated from '@civ-clone/base-unit-action-great-person/Rules/GreatWorkCreated';
/** What comes of what a great person did, and word of it. */
export declare const getRules: (
  game: Game
) => (
  | GreatPersonBorn
  | GreatPersonHurried
  | GreatPersonJoined
  | GreatPersonTraded
  | GreatWorkCreated
)[];
export default getRules;
