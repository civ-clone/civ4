import ComputerLaunch from '@civ-clone/base-spaceship/lib/Rules/ComputerLaunch';
import ComputerSpaceshipPart from '@civ-clone/base-spaceship/lib/Rules/ComputerSpaceshipPart';
import { Game } from '@civ-clone/core-game';
/** What computer players build for their ships, and when they go. */
export declare const getRules: ({
  spaceships,
  turn,
}: Pick<Game, 'spaceships' | 'turn'>) => (
  | ComputerLaunch
  | ComputerSpaceshipPart
)[];
export default getRules;
