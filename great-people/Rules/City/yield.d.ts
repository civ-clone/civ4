import { Game } from '@civ-clone/core-game';
import GreatPersonJoinedYield from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonJoinedYield';
import YieldRule from '@civ-clone/core-city/Rules/Yield';
export declare const getRules: (
  game: Game
) => (GreatPersonJoinedYield | YieldRule)[];
export default getRules;
