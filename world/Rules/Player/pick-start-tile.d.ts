import { Game } from '@civ-clone/core-game';
import PickStartTile from '@civ-clone/core-world-generator/Rules/PickStartTile';
export declare const getRules: (
  game: Pick<Game, 'goodyHuts' | 'players' | 'rules' | 'terrainFeatures'>
) => PickStartTile[];
export default getRules;
