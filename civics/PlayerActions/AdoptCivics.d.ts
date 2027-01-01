import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
/** A revolution: taking up one or more of the civics in `value`, by their names, each in the place of the one of its kind. */
export declare class AdoptCivics extends PlayerAction<string[]> {
  constructor(player: Player, civics: string[]);
}
export default AdoptCivics;
