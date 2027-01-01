import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
export type StepGame = Pick<
  Game,
  | 'interactions'
  | 'playerResearch'
  | 'terrainFeatures'
  | 'tileImprovements'
  | 'unitImprovements'
>;
/** What it costs `unit` to go from `from` to `to`, beside it, in moves. */
export declare const stepCost: (
  unit: Unit,
  from: Tile,
  to: Tile,
  game: StepGame
) => number;
export default stepCost;
