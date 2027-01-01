import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether `unit` is staying in somebody else's city: it's in nobody's way there, and holds it for nobody. */
export declare const isGuest: (
  unit: Unit,
  { cities }: Pick<Game, 'cities'>
) => boolean;
/** Whether `unit` may go into the city on `to`, which is somebody else's: one they've opened their borders to, at peace. */
export declare const mayVisit: (
  unit: Unit,
  to: Tile,
  game: Pick<Game, 'cities' | 'interactions' | 'rules'>
) => boolean;
