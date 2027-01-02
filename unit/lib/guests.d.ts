import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether `unit` is a spy, whom nobody sees: they go where they like, and are in nobody's way. */
export declare const isUnseen: (unit: Unit) => boolean;
/** Whether `unit` is staying in somebody else's city, or is a spy who isn't in one of their own: it's in nobody's way there, and holds it for nobody. */
export declare const isGuest: (
  unit: Unit,
  { cities }: Pick<Game, 'cities'>
) => boolean;
/** Whether whoever has the city `unit` is a guest in has opened their borders to it, at peace. */
export declare const isWelcome: (
  unit: Unit,
  game: Pick<Game, 'cities' | 'interactions' | 'rules' | 'units'>
) => boolean;
/** Whether `unit` may go into the city on `to`, which is somebody else's: one they've opened their borders to, at peace. A spy may go in among anybody, on land. */
export declare const mayVisit: (
  unit: Unit,
  to: Tile,
  game: Pick<Game, 'cities' | 'interactions' | 'rules' | 'units'>
) => boolean;
