import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import Tile from '@civ-clone/core-world/Tile';
/** `by`, or nobody in particular, has cleared `tile` of its woods, or of whatever else the features' table calls `feature`. */
export declare class FeatureCleared extends Rule<
  [tile: Tile, feature: string, by: Player | null],
  void
> {}
export default FeatureCleared;
