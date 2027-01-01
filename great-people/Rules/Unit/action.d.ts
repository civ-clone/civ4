import { Action } from '@civ-clone/core-unit/Rules/Action';
import { GreatArtist } from '@civ-clone/core-great-person/Kinds';
import { Game } from '@civ-clone/core-game';
import GreatPersonHurry from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonHurry';
import GreatPersonTradeMission from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonTradeMission';
/** What great people are for: each is used up by whatever they do. */
export declare const getRules: (
  game: Game
) => (Action | GreatPersonHurry | GreatPersonTradeMission)[];
/** Who makes a great work. */
export declare const artists: (typeof GreatArtist)[];
export default getRules;
