import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** `unit`, a nuclear weapon that nothing stopped, has gone off over `tile`, where `victims` had land or soldiers. */
export declare class Struck extends Rule<
  [unit: Unit, tile: Tile, victims: Player[]],
  void
> {}
export default Struck;
