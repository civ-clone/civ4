import { Game } from '@civ-clone/core-game';
import { GreatPeopleChoice } from '@civ-clone/base-unit-action-great-person/goldenAge';
/** A golden age takes great people who are each of a different kind, wherever they are: the nearest to `unit` of those its player has who aren't spoken for. */
export declare const choose: (
  game: Pick<Game, 'rules' | 'units'>
) => GreatPeopleChoice;
export default choose;
