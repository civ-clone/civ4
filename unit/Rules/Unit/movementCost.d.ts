import { StepGame } from '../../lib/stepCost';
import { Game } from '@civ-clone/core-game';
import MovementCost from '@civ-clone/core-unit/Rules/MovementCost';
export declare const getRules: (
  game: StepGame & Pick<Game, 'clients' | 'difficulty' | 'transports'>
) => MovementCost[];
export default getRules;
