import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
/** Taking up `value` as the religion of the state, or none. */
export declare class AdoptReligion extends PlayerAction<FoundedReligion | null> {
  constructor(player: Player, religion: FoundedReligion | null);
}
export default AdoptReligion;
