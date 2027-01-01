import { StepGame } from '../../lib/stepCost';
import { Game } from '@civ-clone/core-game';
import MovementCost from '@civ-clone/core-unit/Rules/MovementCost';
export declare const getRules: (
  game: StepGame &
    Pick<
      Game,
      | 'cities'
      | 'cityImprovements'
      | 'clients'
      | 'difficulty'
      | 'extension'
      | 'transports'
    >
) => MovementCost[];
export default getRules;
